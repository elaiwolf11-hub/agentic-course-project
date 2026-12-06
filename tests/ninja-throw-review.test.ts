/**
 * Code-review fixes to the Ninja's throw line (spec 006c v1.4 item 1, criterion 1, Readings 10 to 14).
 */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import type { Vec3 } from "../src/sim/attacks";
import { NinjaActor } from "../src/sim/enemies/ninjaActor";
import { initialNinjaBrain, stepNinjaBrain, throwingGoal, type NinjaSenses } from "../src/sim/enemies/ninjaBrain";
import { HAND_HEIGHT } from "../src/sim/enemies/ninjaBody";
import { createHideSpotFinder } from "../src/sim/enemies/ninjaSpots";
import { NINJA_TUNING as T } from "../src/sim/enemies/ninjaTuning";
import { SOLIDS } from "../src/sim/enemies/spawn";
import { lineClear, type CameraView } from "../src/sim/sight";
import { makeSim } from "./helpers";

/** A camera at `origin` looking straight at `target`. */
function viewAt(origin: Vec3, target: Vec3): CameraView {
  const aim = { x: target.x - origin.x, y: target.y - origin.y, z: target.z - origin.z };
  const length = Math.hypot(aim.x, aim.y, aim.z);
  return { origin, forward: { x: aim.x / length, y: aim.y / length, z: aim.z / length }, halfFovY: (35 * Math.PI) / 180, aspect: 16 / 9 };
}

/** Steps `ninja` for `seconds` with the camera 4 m behind the Character, looking at the Ninja. */
function stepSeen(ninja: NinjaActor, player: Vec3, seconds: number, each: (thrown: boolean) => void = () => {}): void {
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    const n = ninja.position;
    const length = Math.hypot(n.x - player.x, n.z - player.z) || 1;
    const origin = { x: player.x - ((n.x - player.x) / length) * 4, y: player.y + 1.6, z: player.z - ((n.z - player.z) / length) * 4 };
    each(ninja.step(player, viewAt(origin, n), FIXED_DT).thrown !== null);
  }
}

describe('"the straight line from it" starts at its body centre (006c Reading 10)', () => {
  it("throws when the line from its centre is clear, even if the line from its hand is blocked", async () => {
    const ninjaAt = { x: 0, z: 20 };
    const sim = await makeSim({ start: { x: 0, z: 32 } });
    const realFree = sim.freeDistance.bind(sim);
    const free = (f: Vec3, d: Vec3, m: number): number => sim.freeDistance(f, d, m);
    const ninja = new NinjaActor(sim, ninjaAt, createHideSpotFinder(free));
    const player = sim.state.position;
    const hand = (): Vec3 => ({ x: ninja.position.x, y: ninja.position.y + HAND_HEIGHT, z: ninja.position.z });
    // Open ground: on the real Stage both lines are clear.
    expect(lineClear(ninja.position, player, realFree)).toBe(true);
    expect(lineClear(hand(), player, realFree)).toBe(true);
    // Something (only) at hand height now blocks every ray that starts from its hand.
    sim.freeDistance = (from: Vec3, direction: Vec3, max: number): number =>
      Math.abs(from.y - hand().y) < 0.02 && Math.hypot(from.x - hand().x, from.z - hand().z) < 0.02 ? 0 : realFree(from, direction, max);
    expect(lineClear(ninja.position, player, free)).toBe(true);
    expect(lineClear(hand(), player, free)).toBe(false);
    let throws = 0;
    stepSeen(ninja, player, 1.5, (thrown) => {
      if (thrown) throws += 1;
    });
    expect(ninja.state).toBe("throwing");
    expect(throws).toBeGreaterThanOrEqual(1);
    ninja.dispose();
  });
});

const BLOCKED: NinjaSenses = {
  self: { x: 0, y: 7.9, z: -12 },
  player: { x: 0, y: 0.9, z: 0 },
  seen: true,
  wasHit: false,
  canAct: true,
  lineToPlayer: false,
  cameraForward: { x: 0, z: -1 },
  lungeTouched: false,
  findHideSpot: () => ({ x: 40, z: 40 }),
};
const SPOT = { x: 6, z: -10 };
const ONE_SECOND = Math.round(1 / FIXED_DT);
/** Searches in 1 s when it searches once every throwSpotSearchEvery (the first at once). */
const MOST_SEARCHES = Math.ceil(1 / T.throwSpotSearchEvery) + 1;

describe("the throw-spot search is kept for a short while (code review: no search every step)", () => {
  function countSearches(senses: NinjaSenses, found: { x: number; z: number } | null, steps: number): number {
    let calls = 0;
    const findThrowSpot = (): { x: number; z: number } | null => {
      calls += 1;
      return found;
    };
    let state = initialNinjaBrain();
    for (let i = 0; i < steps; i++) {
      const d = stepNinjaBrain(state, { ...senses, findThrowSpot }, FIXED_DT);
      expect(d.throwAt).toBeNull();
      state = d.state;
    }
    return calls;
  }

  it("with no spot to find, 1 s of blocked steps searches only a few times", () => {
    const calls = countSearches(BLOCKED, null, ONE_SECOND);
    expect(calls).toBeGreaterThanOrEqual(2);
    expect(calls).toBeLessThanOrEqual(MOST_SEARCHES);
  });

  it("standing on its spot with the line still blocked, 1 s searches only a few times", () => {
    const calls = countSearches({ ...BLOCKED, self: { x: SPOT.x, y: 0.9, z: SPOT.z } }, SPOT, ONE_SECOND);
    expect(calls).toBeGreaterThanOrEqual(2);
    expect(calls).toBeLessThanOrEqual(MOST_SEARCHES);
  });

  it("searches again at once when its kept spot leaves 8 to 25 m of the Character", () => {
    let calls = 0;
    const findThrowSpot = (): { x: number; z: number } => {
      calls += 1;
      return SPOT;
    };
    const atSpot = { ...BLOCKED, self: { x: SPOT.x, y: 0.9, z: SPOT.z }, findThrowSpot };
    let state = stepNinjaBrain(initialNinjaBrain(), atSpot, FIXED_DT).state;
    state = stepNinjaBrain(state, atSpot, FIXED_DT).state;
    expect(calls).toBe(1);
    // The Character walks off: the spot is now about 25.7 m from it.
    const far = { ...atSpot, player: { x: 0, y: 0.9, z: 15 } };
    const d = stepNinjaBrain(state, far, FIXED_DT);
    expect(calls).toBe(2);
    expect(d.state.mode).toBe("moving to throw");
  });
});

describe("it stands at a reached throw spot while it throws (code review: no flip back)", () => {
  const found = { ...BLOCKED, findThrowSpot: () => SPOT };
  /** Its centre 0.3 m from the spot (within throwSpotArrive), with a clear line. */
  const nearSpot = { ...found, self: { x: SPOT.x + 0.3, y: 3.8, z: SPOT.z }, lineToPlayer: true };

  it("keeps the spot as its goal instead of stopping short where it stands", () => {
    const moving = stepNinjaBrain(initialNinjaBrain(), found, FIXED_DT);
    expect(moving.state.throwSpot).toEqual(SPOT);
    const d = stepNinjaBrain(moving.state, nearSpot, FIXED_DT);
    expect(d.state.mode).toBe("throwing");
    expect(d.goal).toEqual(SPOT);
    expect(d.state.throwSpot).toEqual(SPOT);
    // It slips behind the edge for a step: still the same spot, no new search needed.
    const slipped = stepNinjaBrain(d.state, { ...nearSpot, lineToPlayer: false }, FIXED_DT);
    expect(slipped.goal).toEqual(SPOT);
  });

  it("lets the spot go when the Character leaves 8 to 25 m of it", () => {
    const moving = stepNinjaBrain(initialNinjaBrain(), found, FIXED_DT);
    const throwing = stepNinjaBrain(moving.state, nearSpot, FIXED_DT);
    // The Character walks off: the spot is now about 25.7 m from it, so it closes in as usual (item 1).
    const far = { ...nearSpot, player: { x: 0, y: 0.9, z: 15 } };
    const d = stepNinjaBrain(throwing.state, far, FIXED_DT);
    expect(d.state.mode).toBe("throwing");
    expect(d.state.throwSpot).toBeNull();
    expect(d.goal).toEqual(throwingGoal(far.self, far.player));
  });

  it("does not stop short of a spot it has not reached (item 1: in range it stands still)", () => {
    const moving = stepNinjaBrain(initialNinjaBrain(), found, FIXED_DT);
    const short = { ...nearSpot, self: { x: SPOT.x + 2, y: 3.8, z: SPOT.z } };
    const d = stepNinjaBrain(moving.state, short, FIXED_DT);
    expect(d.state.mode).toBe("throwing");
    expect(d.goal).toBeNull();
  });
});

describe("no flip back once it throws from its spot, in the world (code review)", () => {
  it('stepping off a box top to its spot, it does not go back to "moving to throw" within 2 s', async () => {
    const box = SOLIDS[0]; // (0, -12): 6 x 6 m, 3 m tall
    expect(box).toMatchObject({ x: 0, z: -12, height: 3 });
    // The Character stands still 6.5 m from the top's centre, on a diagonal: the top's edge blocks the line.
    const sim = await makeSim({ start: { x: box.x + 6.5 * Math.SQRT1_2, z: box.z + 6.5 * Math.SQRT1_2 } });
    const free = (f: Vec3, d: Vec3, m: number): number => sim.freeDistance(f, d, m);
    const ninja = new NinjaActor(sim, { x: box.x, z: box.z }, createHideSpotFinder(free), box.height);
    const player = sim.state.position;
    let last = "";
    let fromSpotAt = -1;
    const flips: string[] = [];
    let step = 0;
    let spot: { x: number; z: number } | null = null; // the last throw spot it ran to
    stepSeen(ninja, player, 3, () => {
      const state = ninja.state;
      spot = ninja["brain"].throwSpot ?? spot;
      const p = ninja.position;
      const atSpot = spot !== null && Math.hypot(p.x - spot.x, p.z - spot.z) <= T.throwSpotArrive;
      if (fromSpotAt < 0 && state === "throwing" && atSpot) fromSpotAt = step;
      if (fromSpotAt >= 0 && step - fromSpotAt <= 2 / FIXED_DT && last === "throwing" && state === "moving to throw") flips.push((step * FIXED_DT).toFixed(2));
      last = state;
      step += 1;
    });
    expect(fromSpotAt).toBeGreaterThanOrEqual(0);
    expect(flips).toEqual([]);
    ninja.dispose();
  });
});

describe("a reached throw spot whose line is still blocked is dropped for good (006c criterion 1)", () => {
  const OTHER = { x: 9, z: -6 };
  /** Like findThrowSpot: SPOT is nearest, unless it is among the spots to skip. */
  const finder = (_self: { x: number; z: number }, _player: Vec3, skip: readonly { x: number; z: number }[] = []): { x: number; z: number } =>
    skip.some((p) => Math.hypot(p.x - SPOT.x, p.z - SPOT.z) <= T.throwSpotArrive) ? OTHER : SPOT;

  it("standing 4 cm from its spot with the line blocked, it moves on to another spot and never picks the first again", () => {
    const blocked = { ...BLOCKED, findThrowSpot: finder };
    const first = stepNinjaBrain(initialNinjaBrain(), blocked, FIXED_DT);
    expect(first.goal).toEqual(SPOT);
    const arrived = { ...blocked, self: { x: SPOT.x + 0.04, y: 0.9, z: SPOT.z } };
    let state = first.state;
    // At most one search interval later it heads elsewhere, and never back.
    const searchSteps = Math.ceil(T.throwSpotSearchEvery / FIXED_DT);
    for (let i = 0; i < ONE_SECOND; i++) {
      const d = stepNinjaBrain(state, arrived, FIXED_DT);
      if (i >= searchSteps) expect(d.goal).toEqual(OTHER);
      state = d.state;
    }
  });

  it("in the world: off the box top at (-15, 10) it does not stand still in \"moving to throw\", it keeps throwing", async () => {
    const box = SOLIDS.find((o) => o.x === -15 && o.z === 10)!;
    // Its nearest spot's line just grazes the box's corner: 4 cm off that spot the line is blocked.
    const sim = await makeSim({ start: { x: -11.5, z: 13.5 } });
    const free = (f: Vec3, d: Vec3, m: number): number => sim.freeDistance(f, d, m);
    const ninja = new NinjaActor(sim, { x: box.x, z: box.z }, createHideSpotFinder(free), box.height);
    const player = sim.state.position;
    const lastThrows: number[] = [];
    for (let i = 0; i < 5 / FIXED_DT; i++) {
      ninja.takeDamage(0); // a hit counts as being seen (006b item 3): it stays seen the whole time
      const out = ninja.step(player, viewAt({ x: player.x, y: 20, z: player.z }, ninja.position), FIXED_DT);
      const p = ninja.position;
      const distance = Math.hypot(p.x - player.x, p.z - player.z);
      if (out.thrown && distance >= T.throwMinDistance && distance <= T.throwMaxDistance && lineClear(p, player, free)) lastThrows.push(i * FIXED_DT);
    }
    expect(ninja.state).toBe("throwing");
    expect(lastThrows.filter((t) => t >= 3).length).toBeGreaterThanOrEqual(1);
    ninja.dispose();
  });
});
