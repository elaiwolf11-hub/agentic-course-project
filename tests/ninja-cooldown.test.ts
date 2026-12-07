/**
 * Spec 006b items 5 and 10 (verify round 1): while its assassination is not ready (about 8 s from the lunge
 * start) the same Ninja hides and never stalks. A new Ninja (after a defeat, Insert or Run over) is ready at
 * once (Reading 11), so this follows one Ninja through a Run that does not end.
 */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { Combat, NO_ACTION, type CombatInput } from "../src/sim/combat";
import { NINJA_TUNING as T } from "../src/sim/enemies/ninjaTuning";
import { NO_INPUT } from "../src/sim/input";
import type { CameraView } from "../src/sim/sight";
import { makeSim } from "./helpers";

/** The camera looks away (-z from z = -40), so nothing near the Character is in the picture. */
const AWAY: CameraView = { origin: { x: 0, y: 2.5, z: -40 }, forward: { x: 0, y: 0, z: -1 }, halfFovY: (35 * Math.PI) / 180, aspect: 16 / 9 };
const LOOK: CombatInput = { ...NO_ACTION, view: AWAY, aim: { origin: AWAY.origin, direction: AWAY.forward } };

describe("the assassination cooldown (006b items 5 and 10)", () => {
  it("after a lunge the same Ninja shows no 'stalking' until about 8 s after the lunge started", async () => {
    const sim = await makeSim();
    const combat = new Combat(sim, { random: () => 0.5, withNinja: true, pickSpawn: () => ({ x: 45, z: -45 }), pickNinjaSpawn: () => ({ x: 0, z: 20 }) });
    combat.step(LOOK, FIXED_DT);
    combat.step({ ...LOOK, erase: true, togglePause: true, toggleNinjaPause: true }, FIXED_DT);
    let lungeAt: number | null = null;
    const early: string[] = [];
    for (let i = 0; i < 14 / FIXED_DT; i++) {
      sim.step(NO_INPUT, FIXED_DT);
      const e = combat.step(LOOK, FIXED_DT);
      const t = i * FIXED_DT;
      expect(e.runOverStarted ?? false).toBe(false);
      expect(e.ninjaSpawned ?? false).toBe(false); // the same Ninja all along
      if (e.ninjaLunged && lungeAt === null) lungeAt = t;
      const state = combat.ninja?.state;
      if (lungeAt !== null && state === "stalking" && t - lungeAt < T.assassinateCooldown - FIXED_DT) early.push(`${(t - lungeAt).toFixed(2)} s`);
    }
    expect(lungeAt).not.toBeNull();
    expect(early).toEqual([]);
  });
});
