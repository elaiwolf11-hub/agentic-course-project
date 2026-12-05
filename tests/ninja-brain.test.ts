/** Spec 006 items 9 to 15: the Ninja's plan as plain logic, and the hiding spots on the real Stage. */
import { beforeAll, describe, expect, it } from "vitest";
import { BODY_HEIGHT, PILLARS } from "../src/sim/config";
import { FIXED_DT } from "../src/sim/config";
import {
  flatDistance,
  initialNinjaBrain,
  stalkSpot,
  stepNinjaBrain,
  throwingGoal,
  type NinjaBrainState,
  type NinjaDecision,
  type NinjaSenses,
} from "../src/sim/enemies/ninjaBrain";
import { createHideSpotFinder, nearestHideSpot, shadowSpots } from "../src/sim/enemies/ninjaSpots";
import { NINJA, NINJA_TUNING as T } from "../src/sim/enemies/ninjaTuning";
import { isClearOfSolids, isOpenGround } from "../src/sim/enemies/spawn";
import { inShadow } from "../src/sim/sight";
import { createSimulation, type Simulation } from "../src/sim/simulation";

const HIDE = { x: 40, z: 40 };
const BASE: NinjaSenses = {
  self: { x: 0, y: 0.9, z: -20 },
  player: { x: 0, y: 0.9, z: 0 },
  seen: false,
  wasHit: false,
  canAct: true,
  lineToPlayer: true,
  cameraForward: { x: 0, z: -1 },
  lungeTouched: false,
  findHideSpot: () => HIDE,
};

function run(state: NinjaBrainState, senses: Partial<NinjaSenses>, seconds: number): { state: NinjaBrainState; decisions: NinjaDecision[] } {
  const decisions: NinjaDecision[] = [];
  let s = state;
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    const d = stepNinjaBrain(s, { ...BASE, ...senses }, FIXED_DT);
    decisions.push(d);
    s = d.state;
  }
  return { state: s, decisions };
}

const NOT_READY: NinjaBrainState = { ...initialNinjaBrain(), assassinateIn: 5 };

describe("hiding (item 9)", () => {
  it("with the assassination not ready, it heads for the hiding spot", () => {
    const d = stepNinjaBrain(NOT_READY, BASE, FIXED_DT);
    expect(d.state.mode).toBe("hiding");
    expect(d.goal).toEqual(HIDE);
  });

  it("with the Character more than 25 m away it hides even when ready", () => {
    const d = stepNinjaBrain(initialNinjaBrain(), { ...BASE, self: { x: 0, y: 0.9, z: -30 } }, FIXED_DT);
    expect(d.state.mode).toBe("hiding");
  });

  it("keeps its spot while the Character stays 10 m or more from it, and picks again when it comes closer", () => {
    let calls = 0;
    const finder = (): { x: number; z: number } => {
      calls += 1;
      return HIDE;
    };
    let { state } = run(NOT_READY, { findHideSpot: finder }, 0.5);
    expect(calls).toBe(1);
    state = stepNinjaBrain(state, { ...BASE, findHideSpot: finder, player: { x: 35, y: 0.9, z: 35 } }, FIXED_DT).state;
    expect(calls).toBe(2);
  });

  it("with no hiding spot it waits where it is", () => {
    const d = stepNinjaBrain(NOT_READY, { ...BASE, findHideSpot: () => null }, FIXED_DT);
    expect(d.goal).toBeNull();
  });
});

describe("stalking and the assassination (items 10 to 12)", () => {
  it("ready and within 25 m, it heads 8 m behind the Character on the camera's side", () => {
    const d = stepNinjaBrain(initialNinjaBrain(), { ...BASE, self: { x: 0, y: 0.9, z: -20 } }, FIXED_DT);
    expect(d.state.mode).toBe("stalking");
    expect(d.goal).toEqual({ x: 0, z: 8 });
    expect(stalkSpot({ x: 0, z: 0 }, { x: 1, z: 0 })).toEqual({ x: -8, z: 0 });
  });

  it("a stalk spot on a Pillar moves to the nearest open ground beside it (items 7, Reading 10)", () => {
    const pillar = PILLARS[0];
    // 8 m behind a Character at (10, 16) facing +z is the Pillar's centre.
    const spot = stalkSpot({ x: pillar.x, z: pillar.z + 8 }, { x: 0, z: 1 });
    expect(isClearOfSolids(spot, NINJA.radius)).toBe(true);
    // Nearest: just outside the Pillar, not a far-off spot.
    expect(flatDistance(spot, { x: pillar.x, z: pillar.z })).toBeLessThan(pillar.width / 2 + NINJA.radius + 1);
  });

  it("lunges when ready, unseen, within 9 m, with a clear line", () => {
    const d = stepNinjaBrain(initialNinjaBrain(), { ...BASE, self: { x: 0, y: 0.9, z: 8.5 } }, FIXED_DT);
    expect(d.startLunge).toBe(true);
    expect(d.state.mode).toBe("assassinating");
    expect(d.state.assassinateIn).toBeCloseTo(T.assassinateCooldown);
  });

  it("does not lunge when seen, hit, too far, blocked, or not standing", () => {
    const near = { self: { x: 0, y: 0.9, z: 8.5 } };
    for (const extra of [{ seen: true }, { wasHit: true }, { self: { x: 0, y: 0.9, z: 9.5 } }, { lineToPlayer: false }, { canAct: false }]) {
      expect(stepNinjaBrain(initialNinjaBrain(), { ...BASE, ...near, ...extra }, FIXED_DT).startLunge).toBe(false);
    }
  });

  it("the lunge is not cancelled by being seen, ends on a touch, and then it hides", () => {
    const start = stepNinjaBrain(initialNinjaBrain(), { ...BASE, self: { x: 0, y: 0.9, z: 8.5 } }, FIXED_DT).state;
    const seen = stepNinjaBrain(start, { ...BASE, seen: true }, FIXED_DT);
    expect(seen.state.mode).toBe("assassinating");
    const touched = stepNinjaBrain(seen.state, { ...BASE, lungeTouched: true }, FIXED_DT);
    expect(touched.state.mode).toBe("hiding");
  });

  it("a lunge that never touches ends after about 0.6 s; the next starts at least 8 s after the first", () => {
    const start = stepNinjaBrain(initialNinjaBrain(), { ...BASE, self: { x: 0, y: 0.9, z: 8.5 } }, FIXED_DT).state;
    const near = { self: { x: 0, y: 0.9, z: 8.5 } };
    const { decisions } = run(start, near, 10);
    const ended = decisions.findIndex((d) => d.state.mode !== "assassinating");
    expect((ended + 1) * FIXED_DT).toBeCloseTo(T.lungeMaxTime, 1);
    const next = decisions.findIndex((d) => d.startLunge);
    expect((next + 1) * FIXED_DT).toBeGreaterThanOrEqual(T.assassinateCooldown - FIXED_DT * 2);
  });
});

describe("throwing (items 8, 13 to 15)", () => {
  it("seen, it switches to throwing and throws about once per second at the Character", () => {
    const { decisions } = run(NOT_READY, { seen: true }, 3.05);
    expect(decisions[0].state.mode).toBe("throwing");
    const throws = decisions.map((d, i) => (d.throwAt ? i : -1)).filter((i) => i >= 0);
    expect(throws.length).toBe(3);
    expect((throws[1] - throws[0]) * FIXED_DT).toBeCloseTo(T.throwEvery, 2);
    expect(decisions[throws[0]].throwAt).toEqual(BASE.player);
  });

  it("being hit counts as seen", () => {
    expect(stepNinjaBrain(NOT_READY, { ...BASE, wasHit: true }, FIXED_DT).state.mode).toBe("throwing");
  });

  it("does not throw in mid-climb or mid-pull", () => {
    const { decisions } = run(NOT_READY, { seen: true, canAct: false }, 2);
    expect(decisions.some((d) => d.throwAt)).toBe(false);
  });

  it("keeps 8 to 25 m: backs off when closer, closes in when farther, stands still between", () => {
    expect(throwingGoal({ x: 0, z: 5 }, { x: 0, z: 0 })).toEqual({ x: 0, z: 16.5 });
    expect(throwingGoal({ x: 0, z: 30 }, { x: 0, z: 0 })).toEqual({ x: 0, z: 16.5 });
    expect(throwingGoal({ x: 0, z: 15 }, { x: 0, z: 0 })).toBeNull();
  });

  it("after about 2 s unseen it goes back to hiding (or stalking when ready)", () => {
    const seen = run(NOT_READY, { seen: true }, 0.5).state;
    const { decisions } = run(seen, {}, 2.5);
    const back = decisions.findIndex((d) => d.state.mode !== "throwing");
    expect((back + 1) * FIXED_DT).toBeCloseTo(T.backToHidingAfter, 1);
    expect(decisions[back].state.mode).toBe("hiding");
    const ready = run({ ...initialNinjaBrain() }, { seen: true }, 0.2).state;
    expect(run(ready, {}, 2.2).state.mode).toBe("stalking");
  });
});

describe("hiding spots across the Stage (item 9, before verify round 3)", () => {
  it("from Character spots all over the open ground, the chosen spot is about as near as the nearest shadow", async () => {
    const sim = await createSimulation();
    const free = (from: { x: number; y: number; z: number }, d: { x: number; y: number; z: number }, max: number): number =>
      sim.freeDistance(from, d, max);
    const find = createHideSpotFinder(free);
    const misses: string[] = [];
    for (let px = -42; px <= 42; px += 12) {
      for (let pz = -42; pz <= 42; pz += 12) {
        const player = { x: px, z: pz };
        if (!isOpenGround(player, 0.4, 0.05)) continue;
        const spot = find(player);
        let nearestShadow = Infinity;
        for (let x = -48; x <= 48; x += 0.25) {
          for (let z = -48; z <= 48; z += 0.25) {
            const d = Math.hypot(x - px, z - pz);
            if (d < T.hideMinDistance || d >= nearestShadow || !isOpenGround({ x, z }, 0.4, 0.05)) continue;
            if (inShadow({ x, y: BODY_HEIGHT - 0.05, z }, free)) nearestShadow = d;
          }
        }
        const chosen = spot ? flatDistance(spot, player) : Infinity;
        if (chosen > nearestShadow + 1.5) misses.push(`(${px}, ${pz}): chose ${chosen.toFixed(1)}, shadow at ${nearestShadow.toFixed(1)}`);
      }
    }
    expect(misses).toEqual([]);
  }, 120_000);
});

describe("a lunge during the 2 s unseen (Reading 28)", () => {
  const NEAR = { self: { x: 0, y: 0.9, z: -6 } };
  it("a ready Ninja that loses sight while throwing within 9 m lunges on the first unseen step", () => {
    const throwing = run({ ...initialNinjaBrain() }, { ...NEAR, seen: true }, 0.3).state;
    expect(throwing.mode).toBe("throwing");
    const first = stepNinjaBrain(throwing, { ...BASE, ...NEAR }, FIXED_DT);
    expect(first.startLunge).toBe(true);
    expect(first.state.mode).toBe("assassinating");
  });

  it("farther than 9 m, or not ready, it keeps throwing through the 2 s (Reading 26)", () => {
    const ready = run({ ...initialNinjaBrain() }, { seen: true }, 0.3).state;
    expect(run(ready, {}, 1.5).decisions.every((d) => d.state.mode === "throwing" && !d.startLunge)).toBe(true);
    const notReady = run(NOT_READY, { ...NEAR, seen: true }, 0.3).state;
    expect(run(notReady, NEAR, 1.5).decisions.every((d) => d.state.mode === "throwing" && !d.startLunge)).toBe(true);
  });
});

describe("hiding spots on the real Stage (item 9)", () => {
  let sim: Simulation;
  beforeAll(async () => {
    sim = await createSimulation();
  });
  const free = (from: { x: number; y: number; z: number }, d: { x: number; y: number; z: number }, max: number): number =>
    sim.freeDistance(from, d, max);

  it("there are shadow spots, all on open ground with the head height in shadow", () => {
    const spots = shadowSpots(free);
    expect(spots.length).toBeGreaterThan(20);
    for (const s of spots) {
      // Room for the Ninja's body only (verify round 2): shadows beside boxes count as hiding spots.
      expect(isOpenGround(s, 0.4, 0.05)).toBe(true);
      expect(inShadow({ x: s.x, y: BODY_HEIGHT - 0.05, z: s.z }, free)).toBe(true);
    }
  });

  it("the chosen spot is the nearest one at least 10 m from the Character", () => {
    const spots = shadowSpots(free);
    const find = createHideSpotFinder(free);
    const player = { x: 0, z: 0 };
    const spot = find(player)!;
    expect(flatDistance(spot, player)).toBeGreaterThanOrEqual(T.hideMinDistance);
    const nearer = spots.filter((s) => flatDistance(s, player) >= T.hideMinDistance && flatDistance(s, player) < flatDistance(spot, player));
    expect(nearer).toEqual([]);
    expect(nearestHideSpot([], player)).toBeNull();
  });

  // Verify round 1 (C2): the 2 m grid missed the narrow Pillar shadows, so the Ninja ran to a Pillar 25 to 28 m
  // away while shadow 10 to 14 m away was free. Compare with a dense scan of shadowed open ground.
  it.each([
    { x: -1.6, z: -1.3 },
    { x: -6.4, z: -3.4 },
    { x: -3.2, z: -2.3 },
    { x: 20, z: 0 },
    { x: -20, z: -10 },
    // Verify round 2 (C2): the thin shadow strip beside the box at (0, -12) was skipped for a Pillar 30 m away.
    { x: 2.6, z: 5.2 },
    { x: 2.1, z: 3.1 },
  ])("the chosen spot is about as near as the nearest shadow on open ground (Character at %o)", (player) => {
    const spot = createHideSpotFinder(free)(player)!;
    let nearestShadow = Infinity;
    const DENSE_STEP = 0.25;
    for (let x = -48; x <= 48; x += DENSE_STEP) {
      for (let z = -48; z <= 48; z += DENSE_STEP) {
        const d = Math.hypot(x - player.x, z - player.z);
        // Ground the Ninja's body can stand on (its radius plus a hair), not the Brute's roomier spawn rule:
        // round 1's version of this test used the spawn rule and so missed the shadow beside the boxes.
        if (d < T.hideMinDistance || d >= nearestShadow || !isOpenGround({ x, z }, 0.4, 0.05)) continue;
        if (inShadow({ x, y: BODY_HEIGHT - 0.05, z }, free)) nearestShadow = d;
      }
    }
    expect(flatDistance(spot, player)).toBeLessThanOrEqual(nearestShadow + 1.5);
  });
});

describe("standing still while it waits (006b item 5, verify round 1: drift of about 0.5 m)", () => {
  // Shadow spots half a metre apart along +x, like the hiding-spot grid; the nearest at least 10 m from a
  // Character at the origin lies at exactly 10 m.
  const ROW = Array.from({ length: 20 }, (_, i) => ({ x: 10 + i * 0.5, z: 0 }));
  const finder = (player: { x: number; z: number }): { x: number; z: number } | null => nearestHideSpot(ROW, player);

  it("keeps its spot when the Character only shifts a few centimetres toward it", () => {
    const first = stepNinjaBrain(NOT_READY, { ...BASE, self: { x: 10, y: 0.9, z: 0 }, findHideSpot: finder }, FIXED_DT);
    expect(first.goal).toEqual({ x: 10, z: 0 });
    let state = first.state;
    for (const px of [0.01, 0.05, 0.2]) {
      const d = stepNinjaBrain(state, { ...BASE, self: { x: 10, y: 0.9, z: 0 }, player: { x: px, y: 0.9, z: 0 }, findHideSpot: finder }, FIXED_DT);
      expect(d.goal).toEqual({ x: 10, z: 0 });
      state = d.state;
    }
  });

  it("still picks a new spot when the Character comes clearly within 10 m of it", () => {
    const first = stepNinjaBrain(NOT_READY, { ...BASE, findHideSpot: finder }, FIXED_DT);
    const d = stepNinjaBrain(first.state, { ...BASE, player: { x: 1.5, y: 0.9, z: 0 }, findHideSpot: finder }, FIXED_DT);
    expect(d.goal).not.toEqual({ x: 10, z: 0 });
    expect(flatDistance(d.goal!, { x: 1.5, z: 0 })).toBeGreaterThanOrEqual(T.hideMinDistance);
  });
});
