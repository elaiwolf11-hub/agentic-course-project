import { describe, expect, it } from "vitest";
import {
  JUMP_HEIGHT,
  OBSTACLES,
  START_POSITION,
  STAGE_HALF_SIZE,
  WALL_HEIGHT,
  type ObstacleSpec,
} from "../src/sim/config";
import { COURSE_PLATES, COURSE_PLATFORMS, PLATE_SIZE, plateUnder } from "../src/sim/course";
import { makeSim, run, input, YAW_PLUS_X } from "./helpers";

/** Spec 003 AC10: room kept between the course and the walls, the obstacles and the start point. */
const WALL_MARGIN = 2;
const OBSTACLE_MARGIN = 3;
const START_CLEARANCE = 15;
/** Feet must stay this far below the wall top even at the peak of a double jump from the highest top. */
const WALL_ESCAPE_MARGIN = 1;

interface Footprint {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

function footprint(o: { x: number; z: number; width: number; depth: number }): Footprint {
  return { minX: o.x - o.width / 2, maxX: o.x + o.width / 2, minZ: o.z - o.depth / 2, maxZ: o.z + o.depth / 2 };
}

function gapBetween(a: Footprint, b: Footprint): number {
  const dx = Math.max(0, a.minX - b.maxX, b.minX - a.maxX);
  const dz = Math.max(0, a.minZ - b.maxZ, b.minZ - a.maxZ);
  return Math.hypot(dx, dz);
}

function plateFootprint(p: { x: number; z: number }): Footprint {
  return footprint({ x: p.x, z: p.z, width: PLATE_SIZE, depth: PLATE_SIZE });
}

/** Spec 003 item 7: a straight walk back to the start plate (and running this far past it) stays this far from Reset Record. */
const WALK_BACK_OVERSHOOT = 6;
const WALK_BACK_CLEARANCE = 2;
const WALK_SAMPLE_STEP = 0.1;

/** Closest the straight line from `from` through `to` (plus `overshoot` metres past it) comes to a footprint. */
function closestApproach(from: { x: number; z: number }, to: { x: number; z: number }, overshoot: number, f: Footprint): number {
  const length = Math.hypot(to.x - from.x, to.z - from.z);
  const dir = { x: (to.x - from.x) / length, z: (to.z - from.z) / length };
  let closest = Infinity;
  for (let t = 0; t <= length + overshoot; t += WALK_SAMPLE_STEP) {
    const x = from.x + dir.x * t;
    const z = from.z + dir.z * t;
    closest = Math.min(closest, gapBetween({ minX: x, maxX: x, minZ: z, maxZ: z }, f));
  }
  return closest;
}

const corner = (o: ObstacleSpec): { x: number; z: number } => ({ x: Math.sign(o.x), z: Math.sign(o.z) });

describe("spec 003: Test Course layout", () => {
  it("has at least 10 platforms and one plate of each kind (AC1)", () => {
    expect(COURSE_PLATFORMS.length).toBeGreaterThanOrEqual(10);
    const kinds = COURSE_PLATES.map((p) => p.kind).sort();
    expect(kinds).toEqual(["finish", "resetRecord", "start"]);
  });

  it("sits in one corner of the Stage (AC1)", () => {
    const corners = new Set(COURSE_PLATFORMS.map((o) => JSON.stringify(corner(o))));
    expect(corners.size).toBe(1);
    for (const p of COURSE_PLATES) expect(JSON.stringify(corner({ ...p, width: 0, depth: 0, height: 0 }))).toBe([...corners][0]);
  });

  it("stays inside the Stage, away from the walls (AC10)", () => {
    for (const f of [...COURSE_PLATFORMS.map(footprint), ...COURSE_PLATES.map(plateFootprint)]) {
      for (const edge of [f.minX, f.maxX, f.minZ, f.maxZ]) {
        expect(Math.abs(edge)).toBeLessThanOrEqual(STAGE_HALF_SIZE - WALL_MARGIN);
      }
    }
  });

  it("is too low to jump over the edge walls from any top (framing: the Character cannot leave the Stage)", () => {
    for (const o of COURSE_PLATFORMS) {
      expect(o.height + 2 * JUMP_HEIGHT + WALL_ESCAPE_MARGIN).toBeLessThanOrEqual(WALL_HEIGHT);
    }
  });

  it("does not touch the start position or any box obstacle (AC10)", () => {
    const all = [...COURSE_PLATFORMS.map(footprint), ...COURSE_PLATES.map(plateFootprint)];
    for (const f of all) {
      for (const o of OBSTACLES) expect(gapBetween(f, footprint(o))).toBeGreaterThanOrEqual(OBSTACLE_MARGIN);
      const start = { minX: START_POSITION.x, maxX: START_POSITION.x, minZ: START_POSITION.z, maxZ: START_POSITION.z };
      expect(gapBetween(f, start)).toBeGreaterThanOrEqual(START_CLEARANCE);
    }
  });

  it("platforms do not overlap each other", () => {
    for (let i = 0; i < COURSE_PLATFORMS.length; i++) {
      for (let j = i + 1; j < COURSE_PLATFORMS.length; j++) {
        expect(gapBetween(footprint(COURSE_PLATFORMS[i]), footprint(COURSE_PLATFORMS[j]))).toBeGreaterThan(0);
      }
    }
  });

  it("puts the start and Reset Record plates on open ground apart from each other, and the finish on the last platform", () => {
    const start = COURSE_PLATES.find((p) => p.kind === "start")!;
    const reset = COURSE_PLATES.find((p) => p.kind === "resetRecord")!;
    const finish = COURSE_PLATES.find((p) => p.kind === "finish")!;
    for (const p of [start, reset]) {
      expect(p.surface).toBe(0);
      for (const o of COURSE_PLATFORMS) expect(gapBetween(plateFootprint(p), footprint(o))).toBeGreaterThan(1);
    }
    expect(gapBetween(plateFootprint(start), plateFootprint(reset))).toBeGreaterThanOrEqual(3);
    const last = COURSE_PLATFORMS[COURSE_PLATFORMS.length - 1];
    expect(finish.surface).toBe(last.height);
    expect(Math.abs(finish.x - last.x)).toBeLessThanOrEqual((last.width - PLATE_SIZE) / 2);
    expect(Math.abs(finish.z - last.z)).toBeLessThanOrEqual((last.depth - PLATE_SIZE) / 2);
  });

  it("keeps the Reset Record plate off every straight walk back to the start plate (spec item 7: not stepped on by accident)", () => {
    const start = COURSE_PLATES.find((p) => p.kind === "start")!;
    const reset = plateFootprint(COURSE_PLATES.find((p) => p.kind === "resetRecord")!);
    for (const from of [START_POSITION, ...COURSE_PLATFORMS]) {
      expect(closestApproach(from, start, WALK_BACK_OVERSHOOT, reset)).toBeGreaterThanOrEqual(WALK_BACK_CLEARANCE);
    }
  });
});

describe("spec 003: standing on a Pressure Plate", () => {
  it("is detected only while the Character stands on it", async () => {
    const start = COURSE_PLATES.find((p) => p.kind === "start")!;
    const sim = await makeSim({ start: { x: start.x, z: start.z } });
    run(sim, 0.2);
    expect(plateUnder(sim.state)).toBe("start");
    run(sim, 1, input({ forward: true, yaw: YAW_PLUS_X }));
    expect(plateUnder(sim.state)).toBeNull();
  });

  it("does not count while jumping over it", async () => {
    const start = COURSE_PLATES.find((p) => p.kind === "start")!;
    const sim = await makeSim({ start: { x: start.x, z: start.z } });
    run(sim, 0.2);
    sim.step(input({ jump: true }), 1 / 60);
    run(sim, 0.2);
    expect(sim.state.grounded).toBe(false);
    expect(plateUnder(sim.state)).toBeNull();
  });

  it("detects the finish plate on top of the last platform", async () => {
    const finish = COURSE_PLATES.find((p) => p.kind === "finish")!;
    const sim = await makeSim({ start: { x: finish.x, z: finish.z, feetHeight: finish.surface } });
    run(sim, 0.3);
    expect(plateUnder(sim.state)).toBe("finish");
  });
});
