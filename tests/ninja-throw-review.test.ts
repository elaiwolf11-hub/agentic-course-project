/**
 * Code-review fixes to the Ninja's throw line (spec 006c v1.4 item 1, criterion 1, Readings 10 to 14).
 */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import type { Vec3 } from "../src/sim/attacks";
import { NinjaActor } from "../src/sim/enemies/ninjaActor";
import { initialNinjaBrain, stepNinjaBrain, type NinjaSenses } from "../src/sim/enemies/ninjaBrain";
import { HAND_HEIGHT } from "../src/sim/enemies/ninjaBody";
import { createHideSpotFinder } from "../src/sim/enemies/ninjaSpots";
import { NINJA_TUNING as T } from "../src/sim/enemies/ninjaTuning";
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
