/** Spec 007a criteria 3 and 4, readings 5 and 7: the knock-away pushes the Brute in the real physics world. */
import { describe, expect, it } from "vitest";
import { CHARACTER_RADIUS, FIXED_DT, STAGE_HALF_SIZE } from "../src/sim/config";
import { BruteActor, type BruteStepResult } from "../src/sim/enemies/bruteActor";
import { BruteBody, type BodyIntent } from "../src/sim/enemies/bruteBody";
import { BRUTE, BRUTE_TUNING } from "../src/sim/enemies/bruteTuning";
import { KNOCK_MAX_TIME, KNOCK_TIME, advanceKnock, knockMove, knockSpeed, startKnock } from "../src/sim/enemies/knock";
import type { Simulation } from "../src/sim/simulation";
import { makeSim } from "./helpers";

const STILL: BodyIntent = { move: { x: 0, z: 0 }, jump: false };
const flat = (a: { x: number; z: number }, b: { x: number; z: number }): number => Math.hypot(a.x - b.x, a.z - b.z);
const feetOf = (body: BruteBody): number => body.position.y - BRUTE.height / 2;

function settle(body: BruteBody, seconds = 0.3): void {
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) body.step(STILL, FIXED_DT);
}

/** Steps a knocked body until the push is over (at most `seconds`); returns how long it stayed knocked. */
function untilLanded(body: BruteBody, seconds = 3.5): number {
  let t = 0;
  while (body.knocked && t < seconds) {
    body.step(STILL, FIXED_DT);
    t += FIXED_DT;
  }
  return t;
}

/** Steps the actor (Character standing still) while it is knocked; returns every step's result. */
function actorWhileKnocked(brute: BruteActor, sim: Simulation): BruteStepResult[] {
  const results: BruteStepResult[] = [];
  for (let i = 0; i < 3 / FIXED_DT && brute.knocked; i++) results.push(brute.step(sim.state, FIXED_DT));
  return results;
}

describe("the knock-away push as plain logic (knock.ts)", () => {
  it("covers the distance in KNOCK_TIME at a constant speed, then stops", () => {
    expect(knockSpeed(6)).toBeCloseTo(6 / KNOCK_TIME);
    let knock = startKnock({ x: 0, z: 2 }, 6); // not unit length: normalised
    let travelled = 0;
    for (let i = 0; i < 60; i++) {
      travelled += Math.hypot(knockMove(knock, FIXED_DT).x, knockMove(knock, FIXED_DT).z);
      knock = advanceKnock(knock, FIXED_DT, false) ?? knock;
    }
    expect(travelled).toBeCloseTo(6, 5);
  });

  it("is over only once KNOCK_TIME has passed and the body stands, or at the safety cap", () => {
    const knock = startKnock({ x: 1, z: 0 }, 6);
    expect(advanceKnock(knock, KNOCK_TIME / 2, true)).not.toBeNull();
    expect(advanceKnock(knock, KNOCK_TIME, false)).not.toBeNull();
    expect(advanceKnock(knock, KNOCK_TIME, true)).toBeNull();
    expect(advanceKnock(knock, KNOCK_MAX_TIME, false)).toBeNull();
  });
});

describe("the Brute's body is pushed (criteria 3 and 4)", () => {
  it("is pushed about 6 m on open flat ground, knocked in flight and not knocked after landing", async () => {
    const sim = await makeSim();
    const body = new BruteBody(sim, { x: 20, z: 0 });
    settle(body);
    const start = body.position;
    body.knock({ x: 1, z: 0 }, 6);
    expect(body.knocked).toBe(true);
    body.step(STILL, FIXED_DT);
    expect(feetOf(body)).toBeGreaterThan(0.01); // it leaves the ground
    expect(body.knocked).toBe(true);
    const time = untilLanded(body) + FIXED_DT;
    expect(body.knocked).toBe(false);
    expect(time).toBeGreaterThanOrEqual(KNOCK_TIME - 1e-6);
    expect(time).toBeLessThan(KNOCK_TIME + 0.3);
    expect(body.position.x - start.x).toBeGreaterThan(4.5);
    expect(body.position.x - start.x).toBeLessThan(7.5);
    expect(Math.abs(body.position.z - start.z)).toBeLessThan(0.1);
    expect(feetOf(body)).toBeCloseTo(0, 1);
    body.dispose();
  });

  it("a 12 m push (the finisher) goes about twice as far", async () => {
    const sim = await makeSim();
    const body = new BruteBody(sim, { x: 15, z: 0 });
    settle(body);
    const start = body.position;
    body.knock({ x: 1, z: 0 }, 12);
    untilLanded(body);
    expect(body.position.x - start.x).toBeGreaterThan(9);
    expect(body.position.x - start.x).toBeLessThan(15);
    body.dispose();
  });

  it("stops at a box face and never passes through or onto it", async () => {
    const sim = await makeSim();
    const body = new BruteBody(sim, { x: 0, z: -5 }); // the 6 x 6 box centred at (0, -12): its face is at z = -9
    settle(body);
    body.knock({ x: 0, z: -1 }, 12);
    let deepest = body.position.z;
    let highest = feetOf(body);
    for (let i = 0; i < 90; i++) {
      body.step(STILL, FIXED_DT);
      deepest = Math.min(deepest, body.position.z);
      highest = Math.max(highest, feetOf(body));
    }
    expect(deepest).toBeGreaterThan(-9 + BRUTE.radius - 0.1);
    expect(highest).toBeLessThan(1);
    expect(body.knocked).toBe(false);
    body.dispose();
  });

  it("stops at the Stage wall and never leaves the Stage", async () => {
    const sim = await makeSim();
    const body = new BruteBody(sim, { x: STAGE_HALF_SIZE - 4, z: 0 });
    settle(body);
    body.knock({ x: 1, z: 0 }, 12);
    let farthest = body.position.x;
    for (let i = 0; i < 90; i++) {
      body.step(STILL, FIXED_DT);
      farthest = Math.max(farthest, body.position.x);
    }
    expect(farthest).toBeLessThan(STAGE_HALF_SIZE - BRUTE.radius + 0.05);
    expect(body.knocked).toBe(false);
    body.dispose();
  });

  it("a second knock during a push starts a new push (new direction, timer restarts)", async () => {
    const sim = await makeSim();
    const body = new BruteBody(sim, { x: 20, z: 0 });
    settle(body);
    const start = body.position;
    body.knock({ x: 1, z: 0 }, 6);
    for (let i = 0; i < Math.round(0.2 / FIXED_DT); i++) body.step(STILL, FIXED_DT);
    body.knock({ x: 0, z: 1 }, 6);
    for (let i = 0; i < Math.round(0.3 / FIXED_DT); i++) body.step(STILL, FIXED_DT);
    expect(body.knocked).toBe(true); // 0.5 s after the first knock, but only 0.3 s into the second
    untilLanded(body);
    expect(body.position.x - start.x).toBeGreaterThan(2);
    expect(body.position.x - start.x).toBeLessThan(4);
    expect(body.position.z - start.z).toBeGreaterThan(4.5);
    expect(body.position.z - start.z).toBeLessThan(7.5);
    body.dispose();
  });
});

describe("a knocked Brute cannot act (reading 5)", () => {
  it("a wind-up is cancelled: no strike and no landing shockwave while knocked, then it chases again", async () => {
    const sim = await makeSim();
    const close = BRUTE.radius + CHARACTER_RADIUS + BRUTE_TUNING.strikeReach / 2;
    const brute = new BruteActor(sim, { x: close, z: 0 });
    for (let i = 0; i < 60 && brute.state !== "winding up"; i++) brute.step(sim.state, FIXED_DT);
    expect(brute.state).toBe("winding up");
    const hp = brute.hp;
    brute.knock({ x: 1, z: 0 }, 6);
    expect(brute.knocked).toBe(true);
    const results = actorWhileKnocked(brute, sim);
    expect(brute.knocked).toBe(false);
    expect(results.length).toBeGreaterThan(Math.round(KNOCK_TIME / FIXED_DT) - 2);
    expect(results.some((r) => r.struck || r.reachedUp || r.sideHit || r.landedOnCharacter || r.landedAt !== null)).toBe(false);
    expect(brute.hp).toBe(hp);
    expect(flat(brute.position, sim.state.position)).toBeGreaterThan(4.5);
    // It resumes from the chase: it comes back at the Character (walking, or leaping now that it is far enough).
    expect(["chasing", "leaping"]).toContain(brute.state);
    const before = flat(brute.position, sim.state.position);
    for (let i = 0; i < 2 / FIXED_DT; i++) brute.step(sim.state, FIXED_DT);
    expect(flat(brute.position, sim.state.position)).toBeLessThan(before - 1);
    brute.dispose();
  });

  it("a leap in flight is cancelled: pushed away, no pin, no shockwave", async () => {
    const sim = await makeSim();
    const brute = new BruteActor(sim, { x: 10, z: 0 });
    for (let i = 0; i < 120 && brute.feetHeight < 0.5; i++) brute.step(sim.state, FIXED_DT);
    expect(brute.state).toBe("leaping");
    expect(brute.feetHeight).toBeGreaterThan(0.5);
    const xAtKnock = brute.position.x;
    brute.knock({ x: 1, z: 0 }, 6);
    const results = actorWhileKnocked(brute, sim);
    expect(results.some((r) => r.struck || r.sideHit || r.landedOnCharacter || r.landedAt !== null)).toBe(false);
    expect(brute.state).not.toBe("leaping");
    expect(brute.position.x).toBeGreaterThan(xAtKnock + 3);
    expect(brute.feetHeight).toBeCloseTo(0, 1);
    brute.dispose();
  });
});
