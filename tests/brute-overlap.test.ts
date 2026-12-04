import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, CHARACTER_RADIUS, FIXED_DT } from "../src/sim/config";
import { BruteActor } from "../src/sim/enemies/bruteActor";
import { BruteBody } from "../src/sim/enemies/bruteBody";
import { BRUTE } from "../src/sim/enemies/bruteTuning";
import { NO_INPUT } from "../src/sim/input";
import type { Simulation } from "../src/sim/simulation";
import { syncCollisionLookup } from "../src/sim/world";
import { input, makeSim, run } from "./helpers";

/**
 * Spec 005 bug (tester 004 run 3 F1): the Brute and the Character can end up inside each other.
 * Cause: Rapier only refreshes its collision lookup in world.step(), which runs once when the Stage is built.
 * Bodies moved later with setTranslation are looked up where they were then, so moving bodies miss each other.
 * Fixed by syncCollisionLookup (world.ts), called after every body move.
 */
const TOUCHING = BRUTE.radius + CHARACTER_RADIUS - 0.05;
const SEGMENTS = BRUTE.height / 2 - BRUTE.radius + (BODY_HEIGHT / 2 - CHARACTER_RADIUS);

/** How far apart the two capsules' surfaces are (negative: inside each other). */
function gap(sim: Simulation, brute: { position: { x: number; y: number; z: number } }): number {
  const p = sim.state.position;
  const b = brute.position;
  const verticalGap = Math.max(0, Math.abs(p.y - b.y) - SEGMENTS);
  return Math.hypot(p.x - b.x, verticalGap, p.z - b.z) - TOUCHING;
}

describe("the Brute and the Character never end up inside each other (spec 005)", () => {
  it("the Brute drops off the first box onto a Character standing just off its face", async () => {
    const sim = await makeSim();
    // The Character walks forward (-z) to the first box (z -15..-9, 3 m high), then steps back a little.
    run(sim, 2, input({ forward: true }));
    run(sim, 0.1, input({ back: true }));
    run(sim, 0.5);
    const brute = new BruteActor(sim, { x: 0, z: -17 });
    let worst = Infinity;
    for (let i = 0; i < 240; i++) {
      sim.step(NO_INPUT, FIXED_DT);
      brute.step(sim.state, FIXED_DT);
      worst = Math.min(worst, gap(sim, brute));
    }
    expect(worst).toBeGreaterThanOrEqual(0);
  });

  it("the Character cannot walk through a standing Brute", async () => {
    const sim = await makeSim();
    const brute = new BruteBody(sim, { x: 0, z: -5 });
    for (let i = 0; i < 12; i++) brute.step({ move: { x: 0, z: 0 }, jump: false }, FIXED_DT);
    let worst = Infinity;
    for (let i = 0; i < 90; i++) {
      run(sim, FIXED_DT, input({ forward: true }));
      worst = Math.min(worst, gap(sim, brute));
    }
    expect(worst).toBeGreaterThanOrEqual(0);
  });
});

describe("refreshing the collision lookup moves nothing (spec 005)", () => {
  it("bodies stay exactly where setTranslation put them", async () => {
    const sim = await makeSim();
    const brute = new BruteBody(sim, { x: 3, z: 4 });
    const { world, body } = sim.physics;
    body.setTranslation({ x: 1.25, y: 2.5, z: -3.75 }, true);
    for (let i = 0; i < 20; i++) syncCollisionLookup(world);
    const p = body.translation();
    expect([p.x, p.y, p.z]).toEqual([1.25, 2.5, -3.75]);
    const before = brute.position;
    for (let i = 0; i < 20; i++) syncCollisionLookup(world);
    expect(brute.position).toEqual(before);
  });
});

describe("the Brute coming down on the Character by walking is no attack (spec 005 item 2, criterion 2)", () => {
  /** Steps the body alone with `move`; returns the worst gap, whether it ever counted a landing, and the steps until its feet were down. */
  function drop(sim: Simulation, brute: BruteBody, move: { x: number; z: number }) {
    let worst = Infinity;
    let landed = false;
    let pinned = false;
    let downAt = -1;
    let leftAt = -1;
    const startFeet = brute.position.y - BRUTE.height / 2;
    for (let i = 0; i < 90; i++) {
      sim.step(NO_INPUT, FIXED_DT);
      const r = brute.step({ move, jump: false }, FIXED_DT);
      landed ||= r.landed;
      pinned ||= r.landedOnCharacter;
      worst = Math.min(worst, gap(sim, brute));
      if (leftAt < 0 && brute.position.y - BRUTE.height / 2 < startFeet - 0.05) leftAt = i;
      if (downAt < 0 && brute.position.y - BRUTE.height / 2 < 0.1) downAt = i;
    }
    return { worst, landed, pinned, downAt, leftAt };
  }

  it("dropped right onto the Character's head on open ground, it is pushed off and is down within 0.5 s", async () => {
    const sim = await makeSim({ start: { x: 5, z: 5 } });
    run(sim, 0.3);
    const brute = new BruteBody(sim, { x: 5, z: 5 }, BODY_HEIGHT + 0.1);
    const { worst, landed, pinned, downAt } = drop(sim, brute, { x: 0, z: 0 });
    expect(landed).toBe(false);
    expect(pinned).toBe(false);
    expect(worst).toBeGreaterThanOrEqual(-0.05);
    expect(downAt).toBeGreaterThanOrEqual(0);
    expect(downAt * FIXED_DT).toBeLessThan(0.5);
  });

  it("walking off the 3 m box onto a Character at its face (wedged against the box), it still gets down beside it", async () => {
    // The first box spans z -15..-9 and is 3 m high; the Character stands just off its +z face.
    const sim = await makeSim({ start: { x: 0, z: -8.45 } });
    run(sim, 0.3);
    const brute = new BruteBody(sim, { x: 0, z: -10 }, 3);
    const { worst, landed, pinned, downAt, leftAt } = drop(sim, brute, { x: 0, z: 1 });
    expect(landed).toBe(false);
    expect(pinned).toBe(false);
    expect(worst).toBeGreaterThanOrEqual(-0.05);
    expect(leftAt).toBeGreaterThanOrEqual(0);
    expect(downAt).toBeGreaterThanOrEqual(0);
    expect((downAt - leftAt) * FIXED_DT).toBeLessThan(0.6);
  });
});
