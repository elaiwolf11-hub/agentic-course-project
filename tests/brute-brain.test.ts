import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, RUN_SPEED } from "../src/sim/config";
import { BRUTE, BRUTE_TUNING } from "../src/sim/enemies/bruteTuning";
import { initialBrain, stepBrain, type Perception } from "../src/sim/enemies/brain";
import {
  ENEMY_SLOTS,
  defeatRunPoints,
  reactToShadow,
  reactToView,
  scaledNumbers,
} from "../src/sim/enemies/enemy";

const BRUTE_CENTRE_Y = BRUTE.height / 2;
const PLAYER_CENTRE_Y = BODY_HEIGHT / 2;

function perception(overrides: Partial<Perception> = {}): Perception {
  return {
    self: { x: 0, y: BRUTE_CENTRE_Y, z: 0 },
    grounded: true,
    blocked: false,
    player: { x: 0, y: PLAYER_CENTRE_Y, z: -20 },
    playerGrounded: true,
    spawnPoint: { x: 0, z: 0 },
    ...overrides,
  };
}

const DT = 1 / 60;

function runBrain(seconds: number, p: Perception, start = initialBrain()) {
  let brain = start;
  const intents = [];
  for (let t = 0; t < seconds - 1e-9; t += DT) {
    const r = stepBrain(brain, p, DT);
    brain = r.brain;
    intents.push(r.intent);
  }
  return { brain, intents };
}

describe("the Brute's fixed numbers (spec 004 numbers table)", () => {
  it("has 300 HP, is about 1.6 times the Character's height and runs at about 80% of its speed", () => {
    expect(BRUTE.maxHp).toBe(300);
    expect(BRUTE.height / BODY_HEIGHT).toBeCloseTo(1.6, 5);
    expect(BRUTE.speed / RUN_SPEED).toBeCloseTo(0.8, 5);
    expect(BRUTE.numbers).toBe("fixed");
    expect(BRUTE_TUNING.strikeDamage).toBe(25);
    expect(BRUTE_TUNING.windUp).toBe(0.6);
    expect(BRUTE_TUNING.strikeRecover).toBeGreaterThanOrEqual(1.5);
    expect(BRUTE_TUNING.jumpHeight).toBe(4);
    expect(BRUTE_TUNING.shockwaveDamage).toBe(10);
    expect(BRUTE_TUNING.shockwaveRadius).toBe(3);
    expect(BRUTE_TUNING.giveUpAfter).toBe(4);
  });
});

describe("pride: head-on chase (spec 004 item 13)", () => {
  it("walks straight at the Character, whatever is in between", () => {
    const { intents } = runBrain(0.1, perception({ player: { x: 10, y: PLAYER_CENTRE_Y, z: -10 } }));
    const dir = intents[intents.length - 1].move;
    expect(dir.x).toBeCloseTo(Math.SQRT1_2, 5);
    expect(dir.z).toBeCloseTo(-Math.SQRT1_2, 5);
  });

  it("jumps when a box blocks its straight line", () => {
    const { intents } = runBrain(0.05, perception({ blocked: true }));
    expect(intents.some((i) => i.jump)).toBe(true);
  });

  it("jumps straight up at a Character standing above it nearby", () => {
    const { intents } = runBrain(0.05, perception({ player: { x: 0, y: 3 + PLAYER_CENTRE_Y, z: -2.5 } }));
    expect(intents.some((i) => i.jump)).toBe(true);
  });
});

describe("strike with a visible wind-up (spec 004 item 14, criterion 8)", () => {
  const close = perception({ player: { x: 0, y: PLAYER_CENTRE_Y, z: -1.5 } });

  it("winds up for 0.6 s standing still, then strikes once", () => {
    const { intents, brain } = runBrain(0.55, close);
    expect(intents.every((i) => !i.strike)).toBe(true);
    expect(intents.every((i) => i.move.x === 0 && i.move.z === 0)).toBe(true);
    expect(brain.mode).toBe("windingUp");
    const after = runBrain(0.1, close, brain);
    expect(after.intents.filter((i) => i.strike)).toHaveLength(1);
  });

  it("strikes are at least 1.5 s apart", () => {
    const { intents } = runBrain(6, close);
    const strikeSteps = intents.flatMap((i, n) => (i.strike ? [n] : []));
    expect(strikeSteps.length).toBeGreaterThanOrEqual(2);
    for (let k = 1; k < strikeSteps.length; k++) {
      expect((strikeSteps[k] - strikeSteps[k - 1]) * DT).toBeGreaterThanOrEqual(1.5);
    }
  });

  it("while recovering after a strike it follows the Character and jumps at whatever blocks it", () => {
    const struck = runBrain(0.65, close).brain;
    expect(struck.mode).toBe("recovering");
    const behindBox = perception({ player: { x: 0, y: PLAYER_CENTRE_Y, z: -6 } });
    expect(stepBrain(struck, { ...behindBox, blocked: true }, DT).intent.jump).toBe(true);
    expect(stepBrain(struck, { ...behindBox, blocked: false }, DT).intent.jump).toBe(false);
  });
});

describe("leaving when it cannot reach the Character (spec 004 item 16, criterion 10)", () => {
  const unreachable = perception({ player: { x: 0, y: 8 + PLAYER_CENTRE_Y, z: -2 }, blocked: false });

  it("keeps trying for about 4 s, then walks back toward its spawn spot", () => {
    const trying = runBrain(3.8, unreachable);
    expect(trying.brain.mode).toBe("chasing");
    const away = { ...unreachable, self: { x: 5, y: BRUTE_CENTRE_Y, z: 5 } };
    const gaveUp = runBrain(0.4, away, trying.brain);
    expect(gaveUp.brain.mode).toBe("leaving");
    const dir = gaveUp.intents[gaveUp.intents.length - 1].move;
    expect(dir.x).toBeCloseTo(-Math.SQRT1_2, 5);
    expect(dir.z).toBeCloseTo(-Math.SQRT1_2, 5);
  });

  it("blocked by a box it cannot clear, it gives up and keeps walking home while the Character stays put", () => {
    const behindBox = perception({ blocked: true, player: { x: 0, y: PLAYER_CENTRE_Y, z: -12 } });
    const gaveUp = runBrain(4.2, behindBox);
    expect(gaveUp.brain.mode).toBe("leaving");
    const away = { ...behindBox, blocked: false, self: { x: 5, y: BRUTE_CENTRE_Y, z: 5 } };
    const walking = runBrain(2, away, gaveUp.brain);
    expect(walking.brain.mode).toBe("leaving");
    const dir = walking.intents[walking.intents.length - 1].move;
    expect(dir.x).toBeCloseTo(-Math.SQRT1_2, 5);
    expect(dir.z).toBeCloseTo(-Math.SQRT1_2, 5);
  });

  it("on its way home it jumps straight up at whatever blocks it (it never walks round)", () => {
    const gaveUp = runBrain(4.5, unreachable).brain;
    expect(gaveUp.mode).toBe("leaving");
    const home = { ...unreachable, self: { x: 5, y: BRUTE_CENTRE_Y, z: 5 } };
    expect(stepBrain(gaveUp, { ...home, blocked: true }, DT).intent.jump).toBe(true);
    expect(stepBrain(gaveUp, { ...home, blocked: false }, DT).intent.jump).toBe(false);
  });

  it("comes again once the Character is back on reachable ground", () => {
    const gaveUp = runBrain(4.5, unreachable).brain;
    expect(gaveUp.mode).toBe("leaving");
    const back = runBrain(0.05, perception({ player: { x: 0, y: PLAYER_CENTRE_Y, z: -10 } }), gaveUp);
    expect(back.brain.mode).toBe("chasing");
  });
});

describe("a leaving Brute that cannot get past something stops jumping (spec 005 item 15, criterion 11)", () => {
  const unreachable = perception({ player: { x: 0, y: 8 + PLAYER_CENTRE_Y, z: -2 } });
  const blockedHome = { ...unreachable, self: { x: 5, y: BRUTE_CENTRE_Y, z: 5 }, blocked: true };

  it("jumps at it for about 4 s, then stands where it is", () => {
    const gaveUp = runBrain(4.5, unreachable).brain;
    const early = runBrain(3.9, blockedHome, gaveUp);
    expect(early.intents.some((i) => i.jump)).toBe(true);
    const late = runBrain(1, blockedHome, runBrain(4.1, blockedHome, gaveUp).brain);
    expect(late.brain.mode).toBe("leaving");
    expect(late.intents.every((i) => !i.jump && i.move.x === 0 && i.move.z === 0)).toBe(true);
  });

  it("with the Character on its head it stops and stands at once; it never carries it home (spec 005 v1.6, pride)", () => {
    const gaveUp = runBrain(4.5, unreachable).brain;
    expect(gaveUp.mode).toBe("leaving");
    // Near the spot where it gave up (so this is not a fresh try), far from its spawn spot (so it would walk home).
    const onHead = perception({
      self: { x: 1, y: BRUTE_CENTRE_Y, z: -2 },
      player: { x: 1, y: BRUTE.height + PLAYER_CENTRE_Y, z: -2 },
      playerOnHead: true,
      spawnPoint: { x: 10, z: 10 },
    });
    const first = runBrain(0.5, onHead, gaveUp);
    expect(first.intents.every((i) => !i.jump && i.move.x === 0 && i.move.z === 0)).toBe(true);
  });

  it("comes again from standing once the Character is on reachable ground", () => {
    const gaveUp = runBrain(4.5, unreachable).brain;
    const standing = runBrain(5, blockedHome, gaveUp).brain;
    const back = runBrain(0.05, perception({ player: { x: 0, y: PLAYER_CENTRE_Y, z: -10 } }), standing);
    expect(back.brain.mode).toBe("chasing");
  });
});

describe("every Enemy: empty slots for later specs (spec 004 item 11, criterion 14)", () => {
  it("has a place for the view reaction, the shadow reaction, scaled numbers and Run Points, all empty", () => {
    expect(ENEMY_SLOTS).toEqual(["reactToView", "reactToShadow", "scaledNumbers", "defeatRunPoints"]);
    expect(reactToView(BRUTE)).toBeNull();
    expect(reactToShadow(BRUTE)).toBeNull();
    expect(scaledNumbers(BRUTE, 7)).toBe(BRUTE);
    expect(defeatRunPoints(BRUTE)).toBe(0);
  });
});

describe("coming down next to the Character (no landing on its head)", () => {
  it("in the air, once it is within strike reach sideways, it stops drifting toward the Character", () => {
    // Mid-jump above the Character's box, 1.5 m away centre to centre (surface gap under the 0.8 m strike reach).
    const p = perception({ self: { x: 0, y: 6, z: 0 }, grounded: false, player: { x: 0, y: 3 + PLAYER_CENTRE_Y, z: -1.5 } });
    const { intent } = stepBrain(initialBrain(), p, DT);
    expect(intent.move).toEqual({ x: 0, z: 0 });
  });

  it("in the air but still far sideways, it keeps drifting toward the Character", () => {
    const p = perception({ self: { x: 0, y: 6, z: 0 }, grounded: false, player: { x: 0, y: 3 + PLAYER_CENTRE_Y, z: -4 } });
    const { intent } = stepBrain(initialBrain(), p, DT);
    expect(intent.move.z).toBeLessThan(-0.9);
  });
});
