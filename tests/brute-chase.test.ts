/**
 * Spec 004 criterion 9 and items 13 and 15, from the player's side: a real Brute (brain and body) chasing a
 * Character who stands still at the start, with the Stage's boxes in the way.
 */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { BruteActor } from "../src/sim/enemies/bruteActor";
import { BRUTE, BRUTE_TUNING } from "../src/sim/enemies/bruteTuning";
import type { Vec2 } from "../src/sim/movement";
import { NO_INPUT } from "../src/sim/input";
import { makeSim } from "./helpers";

/** "About 4 m, within 10%". */
const MAX_PEAK = BRUTE_TUNING.jumpHeight * 1.1;
/** Below this vertical move per step the Brute counts as standing on something. */
const STILL_DY = 1e-3;
const CHASE_SECONDS = 8;

/** Spawn spots behind the first box (centred at (0, -12), 6 x 6 m), plus the spots from verify run 1. */
const BEHIND_THE_BOX: readonly Vec2[] = [
  { x: 0.9, z: -15.7 },
  { x: -3.1, z: -15.6 },
  { x: 3.4, z: -15.5 },
  { x: 22.7, z: -19 },
  { x: 3.65, z: -9.6 },
  ...[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((x) => ({ x, z: -17 })),
];

/**
 * Every jump's peak above the surface it took off from, while the Brute chases a Character at the start.
 * Leaps are left out (the user's call, 2026-12-03): spec 005 item 5 gives the leap its own arc, peak 4 to 5 m,
 * tested in brute-leap-world.
 */
async function jumpPeaks(spawn: Vec2): Promise<number[]> {
  const sim = await makeSim();
  const brute = new BruteActor(sim, spawn);
  const peaks: number[] = [];
  let feet = brute.position.y - BRUTE.height / 2;
  let base: number | null = null;
  let peak = 0;
  let wasNotRising = true;
  let leapt = false;
  for (let i = 0; i < Math.round(CHASE_SECONDS / FIXED_DT); i++) {
    sim.step(NO_INPUT, FIXED_DT);
    brute.step(sim.state, FIXED_DT);
    const next = brute.position.y - BRUTE.height / 2;
    const dy = next - feet;
    if (base === null && wasNotRising && dy > STILL_DY) {
      base = feet;
      peak = next;
    }
    if (base !== null) peak = Math.max(peak, next);
    if (base !== null && brute.state === "leaping") leapt = true;
    const still = Math.abs(dy) < STILL_DY;
    if (base !== null && still) {
      if (!leapt) peaks.push(peak - base);
      base = null;
      leapt = false;
    }
    wasNotRising = dy <= STILL_DY;
    feet = next;
  }
  return peaks;
}

/** The Character's spot and the Brute's spawn spot; each pair has a box or platform across the Brute's path at a slant. */
const SLANTED_BOXES: readonly { readonly character: Vec2; readonly spawn: Vec2 }[] = [
  { character: { x: -9.25, z: -2.92 }, spawn: { x: -31.23, z: -37.28 } }, // verify run 1's log
  { character: { x: -3.2, z: -20 }, spawn: { x: 14.6, z: 2 } },
  { character: { x: 15.1, z: -28.4 }, spawn: { x: -18.1, z: 3.8 } },
  { character: { x: 26.8, z: 12 }, spawn: { x: -29.2, z: -34.5 } },
  { character: { x: -5.2, z: -11.1 }, spawn: { x: -44.6, z: -44.4 } },
  // Through the Test Course corner: several jumps against platform faces.
  { character: { x: 0, z: 0 }, spawn: { x: -48.4, z: 40.7 } },
  { character: { x: 8, z: -30 }, spawn: { x: -48.1, z: 39.9 } },
  { character: { x: -30, z: -10 }, spawn: { x: -48.2, z: 32.5 } },
];
/** Leaving the straight line by more than this, without a jump, is a detour. */
const DETOUR = 1;
/** Close enough to the Character to stop following the line (strike range). */
const ARRIVED = 2.2;

function distanceFromLine(a: Vec2, b: Vec2, p: Vec2): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  return Math.abs((p.x - a.x) * dz - (p.z - a.z) * dx) / Math.hypot(dx, dz);
}

/** How far the Brute strays from its straight line to the Character, on the ground and in the air. */
async function strayFromLine(character: Vec2, spawn: Vec2): Promise<number> {
  const sim = await makeSim({ start: character });
  const brute = new BruteActor(sim, spawn);
  const from = brute.position;
  let stray = 0;
  for (let i = 0; i < Math.round(CHASE_SECONDS / FIXED_DT); i++) {
    sim.step(NO_INPUT, FIXED_DT);
    brute.step(sim.state, FIXED_DT);
    const p = brute.position;
    if (Math.hypot(p.x - character.x, p.z - character.z) < ARRIVED) break;
    stray = Math.max(stray, distanceFromLine(from, character, p));
  }
  return stray;
}

describe("head-on: no detour around a box in the way (spec 004 items 13 and 15)", () => {
  it("does not slide along a slanted box face, on the ground or in the air; it jumps straight up instead", async () => {
    const detours: string[] = [];
    for (const { character, spawn } of SLANTED_BOXES) {
      const stray = await strayFromLine(character, spawn);
      if (stray > DETOUR) detours.push(`spawn (${spawn.x}, ${spawn.z}): ${stray.toFixed(2)} m off the line`);
    }
    expect(detours).toEqual([]);
  });
});

describe("the Brute's jump over a box (spec 004 criterion 9)", () => {
  it("never goes higher than about 4 m above where it took off, even when it jumps against a box face", async () => {
    const tooHigh: string[] = [];
    for (const spawn of BEHIND_THE_BOX) {
      for (const peak of await jumpPeaks(spawn)) {
        if (peak > MAX_PEAK) tooHigh.push(`spawn (${spawn.x}, ${spawn.z}): ${peak.toFixed(2)} m`);
      }
    }
    expect(tooHigh).toEqual([]);
  });
});

/** Steps the Character (standing still) and the Brute until `done` says stop or `seconds` run out; returns the seconds used. */
async function chaseUntil(
  character: { x: number; z: number; feetHeight?: number },
  spawn: Vec2,
  seconds: number,
  done: (brute: BruteActor) => boolean,
): Promise<{ seconds: number; brute: BruteActor }> {
  const sim = await makeSim({ start: character });
  const brute = new BruteActor(sim, spawn);
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    sim.step(NO_INPUT, FIXED_DT);
    brute.step(sim.state, FIXED_DT);
    if (done(brute)) return { seconds: (i + 1) * FIXED_DT, brute };
  }
  return { seconds, brute };
}

describe("giving up and going home with real physics (spec 004 item 16, criterion 10)", () => {
  it("gives up within about 5 s when a platform it cannot clear stands between it and a Character on the ground", async () => {
    // The Character stands on the ground behind course platform P4 (7 m tall); the Brute comes from the other side.
    const { seconds } = await chaseUntil({ x: -44, z: 33 }, { x: -44, z: 10 }, 15, (b) => b.state === "leaving");
    expect(seconds).toBeLessThan(10);
  });

  it("after giving up, it gets back to its spawn spot even with a platform on the way", async () => {
    // The Character waits on the finish platform (13 m); the way home crosses course platform P1.
    const spawn = { x: -5, z: 0 };
    const { brute } = await chaseUntil({ x: -36, z: 29, feetHeight: 13 }, spawn, 30, (b) => b.state === "leaving" && Math.hypot(b.position.x - spawn.x, b.position.z - spawn.z) < 1.5);
    expect(brute.state).toBe("leaving");
    expect(Math.hypot(brute.position.x - spawn.x, brute.position.z - spawn.z)).toBeLessThan(1.5);
  });
});
