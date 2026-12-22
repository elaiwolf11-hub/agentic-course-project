/** Spec 007a-2: hit stun as plain logic, the F3 lines, and a stunned Brute and Ninja in the real physics world. */
import { describe, expect, it } from "vitest";
import type { Vec3 } from "../src/sim/attacks";
import { CHARACTER_RADIUS, FIXED_DT } from "../src/sim/config";
import { BruteActor, type BruteStepResult } from "../src/sim/enemies/bruteActor";
import { BRUTE, BRUTE_TUNING } from "../src/sim/enemies/bruteTuning";
import { NinjaActor } from "../src/sim/enemies/ninjaActor";
import { NinjaBody } from "../src/sim/enemies/ninjaBody";
import { createHideSpotFinder } from "../src/sim/enemies/ninjaSpots";
import { isStunned, restartStun, tickStun } from "../src/sim/enemies/stun";
import { NinjaFight } from "../src/sim/ninjaFight";
import type { CameraView } from "../src/sim/sight";
import type { Simulation } from "../src/sim/simulation";
import { getMoveStats } from "../src/sim/spiritConfig";
import { stunDebugLines } from "../src/sim/stunReadout";
import { makeSim } from "./helpers";

const BLOW_STATS = getMoveStats("combo");

const flat = (a: { x: number; z: number }, b: { x: number; z: number }): number => Math.hypot(a.x - b.x, a.z - b.z);
const steps = (seconds: number): number => Math.round(seconds / FIXED_DT);

/** A camera at `origin` looking straight at `target`. */
function viewAt(origin: Vec3, target: Vec3): CameraView {
  const aim = { x: target.x - origin.x, y: target.y - origin.y, z: target.z - origin.z };
  const length = Math.hypot(aim.x, aim.y, aim.z);
  return { origin, forward: { x: aim.x / length, y: aim.y / length, z: aim.z / length }, halfFovY: (35 * Math.PI) / 180, aspect: 16 / 9 };
}

describe("the stun timer as plain logic (stun.ts)", () => {
  it("a stun lasts its length, then is over", () => {
    let left = restartStun(0, BLOW_STATS.stunTime);
    expect(isStunned(left)).toBe(true);
    for (let i = 0; i < steps(BLOW_STATS.stunTime) - 1; i++) left = tickStun(left, FIXED_DT);
    expect(isStunned(left)).toBe(true);
    left = tickStun(left, FIXED_DT);
    expect(isStunned(left)).toBe(false);
    expect(tickStun(left, FIXED_DT)).toBe(0);
  });

  it("a new blow restarts the stun at full length; stuns do not add up (reading 2)", () => {
    const halfway = tickStun(restartStun(0, BLOW_STATS.stunTime), BLOW_STATS.stunTime / 2);
    expect(restartStun(halfway, BLOW_STATS.stunTime)).toBe(BLOW_STATS.stunTime);
    expect(restartStun(BLOW_STATS.stunTime, BLOW_STATS.stunTime)).toBe(BLOW_STATS.stunTime);
  });

  it("starts with no stun", () => {
    expect(isStunned(0)).toBe(false);
  });
});

describe("the F3 stunned lines (reading 3)", () => {
  it("show only while that Enemy exists, Brute first", () => {
    expect(stunDebugLines(null, null)).toEqual([]);
    expect(stunDebugLines({ stunned: true }, { stunned: false })).toEqual(["Brute stunned: yes", "Ninja stunned: no"]);
    expect(stunDebugLines(null, { stunned: true })).toEqual(["Ninja stunned: yes"]);
    expect(stunDebugLines({}, null)).toEqual(["Brute stunned: no"]);
  });
});

/** Steps the actor (Character standing still) for `seconds`; returns every step's result. */
function stepBrute(brute: BruteActor, sim: Simulation, seconds: number): BruteStepResult[] {
  const results: BruteStepResult[] = [];
  for (let i = 0; i < steps(seconds); i++) results.push(brute.step(sim.state, FIXED_DT));
  return results;
}

describe("a stunned Brute (behaviour 1, criteria 1, 2 and 4)", () => {
  it("stands still and starts no attack while stunned, then chases again", async () => {
    const sim = await makeSim();
    const brute = new BruteActor(sim, { x: 8, z: 0 });
    stepBrute(brute, sim, 0.3); // settled and walking at the Character
    brute.stun(BLOW_STATS.stunTime);
    expect(brute.stunned).toBe(true);
    const at = brute.position;
    const held = stepBrute(brute, sim, BLOW_STATS.stunTime - 2 * FIXED_DT);
    expect(brute.stunned).toBe(true);
    expect(flat(brute.position, at)).toBeLessThan(0.01);
    expect(held.some((r) => r.struck || r.reachedUp || r.landedAt !== null || r.sideHit)).toBe(false);
    stepBrute(brute, sim, 0.1);
    expect(brute.stunned).toBe(false);
    const before = flat(brute.position, sim.state.position);
    stepBrute(brute, sim, 0.5);
    expect(flat(brute.position, sim.state.position)).toBeLessThan(before - 0.5);
    brute.dispose();
  });

  it("a wind-up is cancelled: no strike while stunned", async () => {
    const sim = await makeSim();
    const close = BRUTE.radius + CHARACTER_RADIUS + BRUTE_TUNING.strikeReach / 2;
    const brute = new BruteActor(sim, { x: close, z: 0 });
    for (let i = 0; i < 60 && brute.state !== "winding up"; i++) brute.step(sim.state, FIXED_DT);
    expect(brute.state).toBe("winding up");
    brute.stun(BLOW_STATS.stunTime);
    expect(brute.state).not.toBe("winding up");
    expect(brute.windUp).toBe(0);
    const results = stepBrute(brute, sim, BLOW_STATS.stunTime);
    expect(results.some((r) => r.struck)).toBe(false);
    brute.dispose();
  });

  it("stunned in a leap, it stops leaping and comes down with no shockwave", async () => {
    const sim = await makeSim();
    const brute = new BruteActor(sim, { x: 10, z: 0 });
    for (let i = 0; i < 120 && brute.feetHeight < 0.5; i++) brute.step(sim.state, FIXED_DT);
    expect(brute.state).toBe("leaping");
    const xAtStun = brute.position.x;
    brute.stun(BLOW_STATS.stunTime);
    const results = stepBrute(brute, sim, BLOW_STATS.stunTime - FIXED_DT);
    expect(results.some((r) => r.struck || r.sideHit || r.landedOnCharacter || r.landedAt !== null)).toBe(false);
    expect(brute.feetHeight).toBeCloseTo(0, 1);
    expect(Math.abs(brute.position.x - xAtStun)).toBeLessThan(0.3);
    brute.dispose();
  });

  it("a knock-away ends the stun and pushes it as in 007a (criterion 6)", async () => {
    const sim = await makeSim();
    const brute = new BruteActor(sim, { x: 8, z: 0 });
    stepBrute(brute, sim, 0.3);
    brute.stun(BLOW_STATS.stunTime);
    const at = brute.position;
    brute.knock({ x: 1, z: 0 }, 6);
    expect(brute.stunned).toBe(false);
    expect(brute.knocked).toBe(true);
    for (let i = 0; i < steps(3) && brute.knocked; i++) brute.step(sim.state, FIXED_DT);
    expect(brute.knocked).toBe(false);
    expect(brute.position.x - at.x).toBeGreaterThan(4.5);
    brute.dispose();
  });
});

describe("a stunned Ninja (behaviour 1, reading 1)", () => {
  it("stands still on flat ground and cannot act while stunned, then runs again", async () => {
    const sim = await makeSim({ start: { x: -30, z: 0 } });
    const body = new NinjaBody(sim, { x: 20, z: 0 });
    const player = sim.state.position;
    for (let i = 0; i < steps(0.3); i++) body.step(null, player, FIXED_DT);
    const goal = { x: 30, z: 0 };
    body.stun(BLOW_STATS.stunTime);
    expect(body.stunned).toBe(true);
    expect(body.canAct).toBe(false);
    const at = body.position;
    for (let i = 0; i < steps(BLOW_STATS.stunTime) - 1; i++) body.step(goal, player, FIXED_DT);
    expect(body.stunned).toBe(true);
    expect(flat(body.position, at)).toBeLessThan(0.01);
    for (let i = 0; i < steps(0.5); i++) body.step(goal, player, FIXED_DT);
    expect(body.stunned).toBe(false);
    expect(body.position.x - at.x).toBeGreaterThan(1);
    body.dispose();
  });

  it("running up a wall, it lets go and falls to the ground instead of hanging", async () => {
    const sim = await makeSim({ start: { x: 30, z: 40 } });
    const body = new NinjaBody(sim, { x: 0, z: -5 });
    const player = sim.state.position;
    const goal = { x: 0, z: -22 };
    for (let i = 0; i < 180 && !(body.motion === "wall-running" && body.feetHeight > 1); i++) body.step(goal, player, FIXED_DT);
    expect(body.motion).toBe("wall-running");
    const height = body.feetHeight;
    body.stun(BLOW_STATS.stunTime);
    expect(body.motion).toBe("running");
    body.step(goal, player, FIXED_DT);
    expect(body.feetHeight).toBeLessThan(height);
    for (let i = 0; i < steps(BLOW_STATS.stunTime) - 2; i++) body.step(goal, player, FIXED_DT);
    expect(body.stunned).toBe(true);
    expect(body.feetHeight).toBeLessThan(0.1);
    body.dispose();
  });

  it("pulled by its hook, the hook lets go and it falls", async () => {
    const sim = await makeSim({ start: { x: -30, z: 0 } });
    const body = new NinjaBody(sim, { x: 12, z: -5 });
    const player = sim.state.position;
    const goal = { x: 48, z: -5 };
    for (let i = 0; i < 120 && !(body.motion === "grappling" && body.feetHeight > 1); i++) body.step(goal, player, FIXED_DT);
    expect(body.motion).toBe("grappling");
    const height = body.feetHeight;
    body.stun(BLOW_STATS.stunTime);
    expect(body.hookLine).toBeNull();
    for (let i = 0; i < 10; i++) body.step(goal, player, FIXED_DT);
    expect(body.feetHeight).toBeLessThan(height);
    body.dispose();
  });

  it("throws no shuriken while stunned, and a knock-away ends the stun", async () => {
    const sim = await makeSim({ start: { x: 0, z: 32 } });
    const free = (f: Vec3, d: Vec3, m: number): number => sim.freeDistance(f, d, m);
    const ninja = new NinjaActor(sim, { x: 0, z: 20 }, createHideSpotFinder(free));
    const player = sim.state.position;
    const view = (): CameraView => viewAt({ x: player.x, y: player.y + 1.6, z: player.z + 4 }, ninja.position);
    const step = (): boolean => ninja.step(player, view(), FIXED_DT).thrown !== null;
    for (let i = 0; i < steps(0.35); i++) expect(step()).toBe(false);
    expect(ninja.state).toBe("throwing");
    ninja.stun(BLOW_STATS.stunTime);
    expect(ninja.stunned).toBe(true);
    for (let i = 0; i < steps(BLOW_STATS.stunTime) - 1; i++) expect(step()).toBe(false);
    ninja.knock({ x: 0, z: -1 }, 6);
    expect(ninja.stunned).toBe(false);
    expect(ninja.knocked).toBe(true);
    ninja.dispose();
  });

  it("NinjaFight.stun does nothing without a Ninja and shows stunned on the view", async () => {
    const sim = await makeSim({ start: { x: -30, z: 0 } });
    const fight = new NinjaFight(sim, () => 0.5, () => ({ x: 20, z: 0 }));
    expect(() => fight.stun(BLOW_STATS.stunTime)).not.toThrow();
    const view = viewAt({ x: -30, y: 2, z: 6 }, { x: -30, y: 1, z: -10 });
    fight.step(view, FIXED_DT);
    expect(fight.view!.stunned).toBe(false);
    fight.stun(BLOW_STATS.stunTime);
    expect(fight.view!.stunned).toBe(true);
    for (let i = 0; i < steps(1) && fight.view!.stunned; i++) fight.step(view, FIXED_DT);
    expect(fight.view!.stunned).toBe(false);
  });
});
