/**
 * Code-review fixes to the Ninja's throw line (spec 006c v1.4 item 1, criterion 1, Readings 10 to 14).
 */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import type { Vec3 } from "../src/sim/attacks";
import { NinjaActor } from "../src/sim/enemies/ninjaActor";
import { HAND_HEIGHT } from "../src/sim/enemies/ninjaBody";
import { createHideSpotFinder } from "../src/sim/enemies/ninjaSpots";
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
