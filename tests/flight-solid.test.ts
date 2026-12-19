import RAPIER from "@dimforge/rapier3d-compat";
import { describe, expect, it } from "vitest";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { NO_ACTION } from "../src/sim/combat";
import { CAPSULE_HALF_SEGMENT, CHARACTER_RADIUS, OBSTACLES, PILLARS } from "../src/sim/config";
import type { SimInput } from "../src/sim/input";
import type { Simulation } from "../src/sim/simulation";
import { gameStep, seeded, startFight } from "./fightSetup";
import { input } from "./helpers";

const { jumpHeight, runSpeed, flight } = SPIRIT_WARRIOR.kit;
const AIM = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: 0, z: -1 } };
const STEPS = 600;

/** How near the middle line of his body is to a box, a Pillar, a wall or the ground. */
function nearestSolid(sim: Simulation): number {
  const { x, y, z } = sim.state.position;
  const distances = [-1, -0.5, 0, 0.5, 1].map((part) => {
    const from = { x, y: y + part * CAPSULE_HALF_SEGMENT, z };
    const hit = sim.physics.world.projectPoint(from, true, RAPIER.QueryFilterFlags.ONLY_FIXED);
    if (!hit) return Infinity;
    return hit.isInside ? 0 : Math.hypot(hit.point.x - from.x, hit.point.y - from.y, hit.point.z - from.z);
  });
  return Math.min(...distances);
}

/** Keys and a look picked at random, mostly low and forward, so he keeps running into things. */
function anyKeys(random: () => number): Partial<SimInput> {
  const on = (chance: number): boolean => random() < chance;
  const keys = { forward: on(0.5), back: on(0.2), left: on(0.3), right: on(0.3), up: on(0.2), down: on(0.45), fast: on(0.3) };
  return { ...keys, yaw: random() * 2 * Math.PI, pitch: random() * 2.4 - 1.1 };
}

describe("spec 014: boxes, Pillars, walls and the ground stay solid in Flight", () => {
  it("random flights beside them never put him inside one, also with the Brute and the Ninja against him", async () => {
    const sides = [...OBSTACLES, ...PILLARS].map((s) => ({ x: s.x + s.width / 2 + 0.6, z: s.z + s.depth / 2 + 0.6 }));
    const walls = [{ x: 49, z: 10 }, { x: -49, z: 3 }, { x: 5, z: -49 }];
    const starts = [...sides, ...walls];
    const flights = starts.map((start, i) => ({ start, seed: i }));
    // Two found flights: one got into a solid while a blocked move could slide off an Enemy, one in the build of verify round 2's fix.
    const found = [{ start: starts[6], seed: 3306 }, { start: starts[8], seed: 1008 }];
    let nearest = Infinity;
    for (const { start, seed } of [...flights, ...found]) {
      const body = { start, jumpHeight, runSpeed, flight };
      const near = (by: number) => ({ x: start.x * by, z: start.z * by });
      const random = seeded(seed);
      const f = await startFight({ random, brute: near(0.85), ninja: near(0.9), moves: "combo-knock", body });
      let keys = anyKeys(random);
      for (let step = 0; step < STEPS && !f.combat.runOver; step++) {
        if (step % 20 === 0) keys = anyKeys(random);
        const isFlightPressed = !f.sim.state.inFlight && !f.sim.state.pinned;
        gameStep(f, { ...NO_ACTION, aim: AIM }, input({ ...keys, flight: isFlightPressed }));
        if (f.sim.state.inFlight) nearest = Math.min(nearest, nearestSolid(f.sim));
      }
    }
    expect(nearest).toBeGreaterThan(CHARACTER_RADIUS - 0.001);
  });
});
