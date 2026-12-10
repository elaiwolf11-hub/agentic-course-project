/** Spec 007c behaviour 2: the feet blast as plain logic (cost, cooldown, direction, flash reach) and the launch itself. */
import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, FIXED_DT } from "../src/sim/config";
import {
  FEET_BLAST_COOLDOWN,
  FEET_BLAST_COST,
  FEET_BLAST_LAUNCH_TIME,
  FEET_BLAST_MIN_LIFT_DEGREES,
  FEET_FLASH_REACH,
  KI_MAX,
  WAVE_COST,
} from "../src/sim/spiritConfig";
import { initialKi, stepKi, type KiInput, type KiState } from "../src/sim/spiritKi";
import { feetBlastDirection, feetFlashTargets } from "../src/sim/feetBlast";
import type { Target } from "../src/sim/attacks";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { horizontalSpeed, input, makeSim, run } from "./helpers";

const IDLE: KiInput = { charge: false, still: false, canAct: true, blast: false, wave: false, meleeHits: 0 };
const withKi = (ki: number): KiState => ({ ...initialKi(), ki });
const press = (state: KiState, overrides: Partial<KiInput> = {}) =>
  stepKi(state, { ...IDLE, feetBlast: true, ...overrides }, FIXED_DT);

function wait(state: KiState, seconds: number): KiState {
  let s = state;
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) s = stepKi(s, IDLE, FIXED_DT).state;
  return s;
}

const DEG = Math.PI / 180;
const upAngle = (v: { x: number; y: number; z: number }): number => Math.asin(v.y / Math.hypot(v.x, v.y, v.z)) / DEG;

describe("the feet blast's ki (criteria 2-5)", () => {
  it("fires with enough ki and costs its price, clearly less than the wave", () => {
    const { state, fired } = press(initialKi());
    expect(fired.feet).toBe(true);
    expect(state.ki).toBeCloseTo(KI_MAX - FEET_BLAST_COST, 5);
    expect(FEET_BLAST_COST).toBeLessThan(WAVE_COST);
  });

  it("does nothing with too little ki, and ki stays as it was apart from the passive refill", () => {
    const { state, fired } = press(withKi(FEET_BLAST_COST - 1));
    expect(fired.feet).toBeUndefined();
    expect(state.ki).toBeGreaterThan(FEET_BLAST_COST - 1);
    expect(state.ki).toBeLessThan(FEET_BLAST_COST);
  });

  it("waits for its cooldown before a second launch", () => {
    const first = press(initialKi()).state;
    expect(press(wait(first, FEET_BLAST_COOLDOWN - 0.1)).fired.feet).toBeUndefined();
    expect(press(wait(first, FEET_BLAST_COOLDOWN)).fired.feet).toBe(true);
  });

  it("does nothing while charging or while pinned (reading 7)", () => {
    expect(press(initialKi(), { charge: true, still: true }).fired.feet).toBeUndefined();
    expect(press(initialKi(), { canAct: false }).fired.feet).toBeUndefined();
  });

  it("has its own cooldown: a wave in the same step does not block it", () => {
    const { fired, state } = press(initialKi(), { wave: true });
    expect(fired.wave).toBe(true);
    expect(fired.feet).toBe(true);
    expect(state.ki).toBeCloseTo(KI_MAX - WAVE_COST - FEET_BLAST_COST, 5);
  });
});

describe("the feet blast's direction (reading 2)", () => {
  const facing = { x: 0, z: -1 };

  it("follows the aim exactly in the air, down included", () => {
    const down = { x: 0, y: -0.6, z: -0.8 };
    const d = feetBlastDirection(down, false, facing);
    expect(d.x).toBeCloseTo(0, 6);
    expect(d.y).toBeCloseTo(-0.6, 6);
    expect(d.z).toBeCloseTo(-0.8, 6);
  });

  it("on the ground keeps an upward aim and lifts a flat or downward aim to the least angle", () => {
    expect(upAngle(feetBlastDirection({ x: 0.6, y: 0.8, z: 0 }, true, facing))).toBeCloseTo(53.13, 1);
    const flat = feetBlastDirection({ x: 1, y: 0, z: 0 }, true, facing);
    expect(upAngle(flat)).toBeCloseTo(FEET_BLAST_MIN_LIFT_DEGREES, 4);
    expect(flat.x).toBeGreaterThan(0);
    expect(upAngle(feetBlastDirection({ x: 0, y: -0.5, z: 0.5 }, true, facing))).toBeCloseTo(FEET_BLAST_MIN_LIFT_DEGREES, 4);
  });

  it("on the ground with the aim straight down, lifts along the facing", () => {
    const d = feetBlastDirection({ x: 0, y: -1, z: 0 }, true, facing);
    expect(upAngle(d)).toBeCloseTo(FEET_BLAST_MIN_LIFT_DEGREES, 4);
    expect(d.z).toBeLessThan(0);
  });
});

describe("the feet flash (reading 5)", () => {
  const feet = { x: 0, y: 0, z: 0 };
  const body = (id: number, x: number, y = 1, radius = 0.5, halfHeight = 1): Target => ({
    id,
    position: { x, y, z: 0 },
    radius,
    halfHeight,
  });

  it("reaches an Enemy body right next to the feet, not one a few metres away", () => {
    const near = body(1, 0.5 + FEET_FLASH_REACH - 0.1);
    const far = body(2, 3 + FEET_FLASH_REACH);
    expect(feetFlashTargets(feet, [near, far])).toEqual([1]);
  });

  it("measures to the body's surface, also from above its head", () => {
    const below = body(3, 0, -(1 + FEET_FLASH_REACH - 0.2)); // its head is just under the feet
    const deep = body(4, 0, -(1 + FEET_FLASH_REACH + 0.5));
    expect(feetFlashTargets(feet, [below, deep])).toEqual([3]);
  });
});

describe("the launch (readings 3 and 4)", () => {
  const SPEED = 20;

  async function launchedSim() {
    const sim = await makeSim({ jumpHeight: SPIRIT_WARRIOR.kit.jumpHeight, runSpeed: SPIRIT_WARRIOR.kit.runSpeed });
    run(sim, 0.2, input());
    return sim;
  }

  it("throws the Character along the given velocity, and the move keys do not steer it for the launch time", async () => {
    const sim = await launchedSim();
    const start = sim.state.position;
    sim.launch({ x: 0, y: SPEED * Math.sin(30 * DEG), z: SPEED * Math.cos(30 * DEG) }, FEET_BLAST_LAUNCH_TIME);
    run(sim, FEET_BLAST_LAUNCH_TIME - 0.05, input({ left: true, jump: true, dash: true }));
    expect(sim.state.position.z - start.z).toBeGreaterThan(SPEED * 0.8 * (FEET_BLAST_LAUNCH_TIME - 0.05));
    expect(Math.abs(sim.state.position.x - start.x)).toBeLessThan(0.01);
    expect(sim.state.position.y).toBeGreaterThan(start.y + 0.5);
    expect(sim.state.grounded).toBe(false);
    expect(sim.state.dashing).toBe(false);
  });

  it("feels gravity from the start", async () => {
    const sim = await launchedSim();
    sim.launch({ x: 0, y: 10, z: 0 }, FEET_BLAST_LAUNCH_TIME);
    sim.step(input(), FIXED_DT);
    expect(sim.state.velocity.y).toBeLessThan(10);
  });

  it("gives the move keys back after the launch time", async () => {
    const sim = await launchedSim();
    sim.launch({ x: 0, y: 12, z: 0 }, FEET_BLAST_LAUNCH_TIME);
    run(sim, FEET_BLAST_LAUNCH_TIME + 0.2, input({ back: true }));
    expect(horizontalSpeed(sim)).toBeGreaterThan(1);
  });

  it("leaves the double jump unused, so it works after a launch from the ground", async () => {
    const sim = await launchedSim();
    sim.launch({ x: 0, y: 8, z: 0 }, FEET_BLAST_LAUNCH_TIME);
    run(sim, FEET_BLAST_LAUNCH_TIME + 0.05, input());
    const before = sim.state.velocity.y;
    sim.step(input({ jump: true }), FIXED_DT);
    expect(sim.state.velocity.y).toBeGreaterThan(before + 5);
    run(sim, 0.05, input());
    const after = sim.state.velocity.y;
    sim.step(input({ jump: true }), FIXED_DT);
    expect(sim.state.velocity.y).toBeLessThan(after); // the only air jump is used now
  });

  it("is ended by a knockback from a hit", async () => {
    const sim = await launchedSim();
    sim.launch({ x: 0, y: 5, z: 20 }, FEET_BLAST_LAUNCH_TIME);
    sim.step(input(), FIXED_DT);
    sim.knockback({ x: -8, y: 3, z: 0 });
    sim.step(input(), FIXED_DT);
    expect(sim.state.velocity.x).toBeLessThan(-7);
    expect(Math.abs(sim.state.velocity.z)).toBeLessThan(0.01);
  });

  it("lands back on the ground", async () => {
    const sim = await launchedSim();
    sim.launch({ x: 0, y: 8, z: 5 }, FEET_BLAST_LAUNCH_TIME);
    run(sim, 3, input());
    expect(sim.state.grounded).toBe(true);
    expect(sim.state.position.y).toBeCloseTo(BODY_HEIGHT / 2, 1);
  });
});
