/**
 * Spec 006b item 5 (verify round 1): a hiding Ninja stands in shadow on open ground. Coming down from a Pillar top
 * to a hiding spot right beside its face, it used to hang on the top's edge over the spot (feet about 9.6 m, in sun)
 * and count as arrived, because arriving was judged flat only.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { BODY_HEIGHT, FIXED_DT, OBSTACLES, PILLARS, type ObstacleSpec } from "../src/sim/config";
import { NinjaBody } from "../src/sim/enemies/ninjaBody";
import { shadowSpots } from "../src/sim/enemies/ninjaSpots";
import type { Vec2 } from "../src/sim/movement";
import { inShadow } from "../src/sim/sight";
import type { Simulation } from "../src/sim/simulation";
import { makeSim } from "./helpers";

type V3 = { x: number; y: number; z: number };

/** Flat distance from `p` to the footprint of `o` (0 inside it). */
function toFootprint(p: Vec2, o: ObstacleSpec): number {
  const dx = Math.max(0, Math.abs(p.x - o.x) - o.width / 2);
  const dz = Math.max(0, Math.abs(p.z - o.z) - o.depth / 2);
  return Math.hypot(dx, dz);
}

describe("a hiding spot beside a top's face, reached from the top (006b item 5)", () => {
  let sim: Simulation;
  let spots: Vec2[];
  beforeAll(async () => {
    sim = await makeSim({ start: { x: -30, z: 0 } });
    spots = shadowSpots((f: V3, d: V3, m: number) => sim.freeDistance(f, d, m));
  });

  it.each([
    { name: "Pillar B (-12, -25)", top: PILLARS[1] },
    { name: "Pillar A (10, 8)", top: PILLARS[0] },
    { name: "the box at (0, -12)", top: OBSTACLES[0] },
  ])("from the top of $name it ends standing on the ground at each spot beside the face, in shadow", ({ top }) => {
    const beside = spots.filter((s) => toFootprint(s, top) < 0.8);
    expect(beside.length).toBeGreaterThan(0);
    const perched: string[] = [];
    for (const spot of beside) {
      const body = new NinjaBody(sim, { x: top.x, z: top.z }, top.height);
      for (let i = 0; i < 4 / FIXED_DT; i++) body.step(spot, sim.state.position, FIXED_DT);
      const p = body.position;
      const head = { x: p.x, y: p.y + BODY_HEIGHT / 2 - 0.05, z: p.z };
      const onSpot = Math.hypot(p.x - spot.x, p.z - spot.z) < 0.15;
      const shadow = inShadow(head, (f, d, m) => sim.freeDistance(f, d, m));
      if (body.feetHeight >= 0.5 || !onSpot || !shadow) perched.push(`(${spot.x}, ${spot.z}): feet ${body.feetHeight.toFixed(2)}, shadow ${shadow}`);
      body.dispose();
    }
    expect(perched).toEqual([]);
  });
});
