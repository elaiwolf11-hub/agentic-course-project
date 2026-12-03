import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, FIXED_DT } from "../src/sim/config";
import { initialBrain, stepBrain, type BrainState, type Intent, type Perception } from "../src/sim/enemies/brain";
import { leapWindowOk, solveLeap } from "../src/sim/enemies/leap";
import { BRUTE, BRUTE_TUNING } from "../src/sim/enemies/bruteTuning";
import type { Vec3 } from "../src/sim/attacks";

const DT = FIXED_DT;
const BRUTE_CENTRE_Y = BRUTE.height / 2;
const PLAYER_CENTRE_Y = BODY_HEIGHT / 2;
const LEAP = BRUTE_TUNING.leap;

describe("the leap numbers (spec 005 numbers table)", () => {
  it("5 to 15 m, 8 s apart, peak a bit above 4 m, 0.3 s crouch, at most 4 m up", () => {
    expect(LEAP.minRange).toBe(5);
    expect(LEAP.maxRange).toBe(15);
    expect(LEAP.cooldown).toBe(8);
    expect(LEAP.peak).toBeGreaterThan(4);
    expect(LEAP.peak).toBeLessThan(5);
    expect(LEAP.crouch).toBeCloseTo(0.3, 5);
    expect(LEAP.maxRise).toBe(4);
  });
});

/** Flies the solved leap with the same discrete update the Brute's body uses; returns where its feet cross the target height. */
function fly(from: Vec3, to: Vec3): { landing: Vec3; peak: number; maxOffLine: number } {
  const { velocity } = solveLeap(from, to, DT);
  let p = { ...from };
  let vy = velocity.y;
  let peak = from.y;
  let maxOffLine = 0;
  const line = { x: to.x - from.x, z: to.z - from.z };
  const lineLength = Math.hypot(line.x, line.z);
  for (let step = 0; step < 600; step++) {
    if (step > 0) vy -= BRUTE_TUNING.jumpGravity * DT;
    const next = { x: p.x + velocity.x * DT, y: p.y + vy * DT, z: p.z + velocity.z * DT };
    peak = Math.max(peak, next.y);
    const offLine = Math.abs((next.x - from.x) * line.z - (next.z - from.z) * line.x) / lineLength;
    maxOffLine = Math.max(maxOffLine, offLine);
    if (vy < 0 && next.y <= to.y) {
      const f = (p.y - to.y) / (p.y - next.y);
      return { landing: { x: p.x + (next.x - p.x) * f, y: to.y, z: p.z + (next.z - p.z) * f }, peak, maxOffLine };
    }
    p = next;
  }
  throw new Error("never came down");
}

describe("solving the leap (spec 005 items 5 and 7, criteria 4 and 5)", () => {
  const from = { x: 0, y: 0, z: 0 };
  const cases: Array<[string, Vec3]> = [
    ["6 m", { x: 6, y: 0, z: 0 }],
    ["10 m on a slant", { x: 6, y: 0, z: -8 }],
    ["15 m", { x: 0, y: 0, z: 15 }],
    ["10 m and 3 m down", { x: 10, y: -3, z: 0 }],
    ["10 m and 3 m up", { x: -10, y: 3, z: 0 }],
  ];
  for (const [name, to] of cases) {
    it(`lands within 0.3 m flat of the target: ${name}`, () => {
      const { landing, peak, maxOffLine } = fly(from, to);
      expect(Math.hypot(landing.x - to.x, landing.z - to.z)).toBeLessThan(0.3);
      expect(peak - from.y).toBeGreaterThan(4);
      expect(peak - from.y).toBeLessThan(5);
      expect(maxOffLine).toBeLessThan(1e-9);
    });
  }

  it("its path starts at the take-off spot and ends at the target", () => {
    const to = { x: 8, y: 0, z: 0 };
    const { path } = solveLeap(from, to, DT);
    expect(path[0]).toEqual(from);
    const last = path[path.length - 1];
    expect(Math.hypot(last.x - to.x, last.z - to.z)).toBeLessThan(0.3);
    expect(Math.max(...path.map((q) => q.y))).toBeGreaterThan(4);
  });

  it("the window: 5 to 15 m flat, no more than 4 m above its feet", () => {
    expect(leapWindowOk(from, { x: 4.9, y: 0, z: 0 })).toBe(false);
    expect(leapWindowOk(from, { x: 5.1, y: 0, z: 0 })).toBe(true);
    expect(leapWindowOk(from, { x: 0, y: 0, z: 14.9 })).toBe(true);
    expect(leapWindowOk(from, { x: 0, y: 0, z: 15.1 })).toBe(false);
    expect(leapWindowOk(from, { x: 8, y: 3.9, z: 0 })).toBe(true);
    expect(leapWindowOk(from, { x: 8, y: 4.1, z: 0 })).toBe(false);
    expect(leapWindowOk(from, { x: 8, y: -3, z: 0 })).toBe(true);
  });
});

function perception(target: Vec3 | null, overrides: Partial<Perception> = {}): Perception {
  const player = target ? { x: target.x, y: target.y + PLAYER_CENTRE_Y, z: target.z } : { x: 0, y: PLAYER_CENTRE_Y, z: -10 };
  return {
    self: { x: 0, y: BRUTE_CENTRE_Y, z: 0 },
    grounded: true,
    blocked: false,
    player,
    playerGrounded: true,
    spawnPoint: { x: 0, z: 0 },
    leapTarget: target,
    ...overrides,
  };
}

function runBrain(seconds: number, p: Perception | ((t: number) => Perception), start: BrainState = initialBrain()) {
  let brain = start;
  const intents: Intent[] = [];
  const modes: string[] = [];
  let t = 0;
  for (; t < seconds - 1e-9; t += DT) {
    const r = stepBrain(brain, typeof p === "function" ? p(t) : p, DT);
    brain = r.brain;
    intents.push(r.intent);
    modes.push(brain.mode);
  }
  return { brain, intents, modes };
}

describe("when it leaps (spec 005 items 3, 4 and 5, criterion 3)", () => {
  const tenAway = { x: 0, y: 0, z: -10 };

  it("crouches for about 0.3 s standing still, then takes off at the Character's spot", () => {
    const { intents, modes } = runBrain(0.5, perception(tenAway));
    const takeOff = intents.findIndex((i) => i.leap !== null);
    expect(takeOff * DT).toBeGreaterThan(0.25);
    expect(takeOff * DT).toBeLessThan(0.4);
    expect(intents[takeOff].leap).toEqual(tenAway);
    expect(modes.slice(0, takeOff).every((m) => m === "crouching")).toBe(true);
    expect(intents.slice(0, takeOff).every((i) => i.move.x === 0 && i.move.z === 0 && !i.jump)).toBe(true);
  });

  it("never inside 5 m or beyond 15 m: it walks", () => {
    for (const z of [-4, -16]) {
      const { intents, modes } = runBrain(2, perception({ x: 0, y: 0, z }));
      expect(intents.every((i) => i.leap === null)).toBe(true);
      expect(modes).not.toContain("crouching");
    }
  });

  it("with no clear arc (no target) it walks and hops as in 004, and leaps as soon as one exists", () => {
    const blocked = runBrain(1, perception(null, { player: { x: 0, y: PLAYER_CENTRE_Y, z: -10 } }));
    expect(blocked.intents.every((i) => i.leap === null)).toBe(true);
    expect(blocked.intents[blocked.intents.length - 1].move.z).toBeLessThan(0);
    const clear = runBrain(0.5, perception(tenAway), blocked.brain);
    expect(clear.intents.some((i) => i.leap !== null)).toBe(true);
  });

  it("checks again at take-off: a Character that came within 5 m means no leap, and the leap stays ready", () => {
    const close = { x: 0, y: 0, z: -3 };
    const { intents, brain } = runBrain(0.5, (t) => (t < 0.15 ? perception(tenAway) : perception(close)));
    expect(intents.every((i) => i.leap === null)).toBe(true);
    expect(brain.leapCooldown).toBe(0);
  });

  it("two take-offs are at least 8 s apart, counted from take-off", () => {
    const { intents } = runBrain(20, () => perception(tenAway));
    const takeOffs = intents.flatMap((i, n) => (i.leap ? [n * DT] : []));
    expect(takeOffs.length).toBeGreaterThanOrEqual(2);
    for (let k = 1; k < takeOffs.length; k++) expect(takeOffs[k] - takeOffs[k - 1]).toBeGreaterThanOrEqual(8);
  });

  it("in the air after take-off it does not steer or jump; it is chasing again once it is down", () => {
    const up = runBrain(0.35, perception(tenAway));
    expect(up.brain.mode).toBe("leaping");
    const flying = runBrain(0.5, perception(tenAway, { grounded: false }), up.brain);
    expect(flying.modes.every((m) => m === "leaping")).toBe(true);
    expect(flying.intents.every((i) => i.move.x === 0 && i.move.z === 0 && !i.jump && i.leap === null)).toBe(true);
    const down = runBrain(0.05, perception(tenAway), flying.brain);
    expect(down.brain.mode).not.toBe("leaping");
  });

  it("a leaving Brute never leaps", () => {
    const leaving: BrainState = { ...initialBrain(), mode: "leaving", gaveUpAt: { x: 0, z: -10, wasAbove: false } };
    const { intents, modes } = runBrain(3, perception(tenAway), leaving);
    expect(intents.every((i) => i.leap === null)).toBe(true);
    expect(modes.every((m) => m === "leaving")).toBe(true);
  });
});
