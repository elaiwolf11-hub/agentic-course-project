/** Spec 007c in the fight: Ctrl + Space launches Spirit Warrior and its flash hurts a close Enemy; the Test Character is unchanged. */
import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, FIXED_DT } from "../src/sim/config";
import { Combat, NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { BRUTE } from "../src/sim/enemies/bruteTuning";
import { randomSpawnPoint } from "../src/sim/enemies/spawn";
import { SPIRIT_WARRIOR, type MoveSet } from "../src/sim/characters";
import type { Vec2 } from "../src/sim/movement";
import { NO_INPUT, type SimInput } from "../src/sim/input";
import type { Simulation } from "../src/sim/simulation";
import { FEET_BLAST_COST, FEET_FLASH_DAMAGE, KI_MAX, WAVE_DAMAGE } from "../src/sim/spiritConfig";
import { makeSim } from "./helpers";

/** The camera looks along +z, level. */
const AIM_PLUS_Z = { origin: { x: 0, y: 2.5, z: -4 }, direction: { x: 0, y: 0, z: 1 } };

interface Fight {
  readonly sim: Simulation;
  readonly combat: Combat;
}

async function fight(spot: Vec2, moves?: MoveSet): Promise<Fight> {
  const sim = await makeSim(moves ? { jumpHeight: SPIRIT_WARRIOR.kit.jumpHeight, runSpeed: SPIRIT_WARRIOR.kit.runSpeed } : undefined);
  let s = 7;
  const random = (): number => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
  let first = true;
  const combat = new Combat(sim, {
    random,
    moves,
    pickSpawn: (r, player) => {
      if (!first) return randomSpawnPoint(r, player);
      first = false;
      return spot;
    },
  });
  act({ sim, combat });
  combat.holdEnemy("brute", true);
  for (let i = 0; i < 12; i++) act({ sim, combat });
  return { sim, combat };
}

function act(f: Fight, action: Partial<CombatInput> = {}, move: SimInput = NO_INPUT): CombatEvents {
  f.sim.step(move, FIXED_DT);
  return f.combat.step({ ...NO_ACTION, aim: AIM_PLUS_Z, ...action }, FIXED_DT);
}

function actFor(f: Fight, seconds: number, action: Partial<CombatInput> = {}, move: SimInput = NO_INPUT): CombatEvents[] {
  const all: CombatEvents[] = [];
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) all.push(act(f, action, move));
  return all;
}

const feetHeight = (f: Fight): number => f.sim.state.position.y - BODY_HEIGHT / 2;

describe("the feet blast in the fight (spec 007c criteria 2 and 8)", () => {
  it("launches Spirit Warrior toward the aim and costs its ki", async () => {
    const f = await fight({ x: 30, z: -30 }, "combo-knock");
    const start = f.sim.state.position;
    const events = act(f, { feetBlast: true });
    expect(events.feetBlast).toBeDefined();
    expect(f.combat.ki?.ki).toBeCloseTo(KI_MAX - FEET_BLAST_COST, 0);
    actFor(f, 0.25);
    expect(feetHeight(f)).toBeGreaterThan(0.5);
    expect(f.sim.state.position.z - start.z).toBeGreaterThan(3);
    expect(Math.abs(f.sim.state.position.x - start.x)).toBeLessThan(0.1);
  });

  it("works again in the air after the cooldown", async () => {
    const f = await fight({ x: 30, z: -30 }, "combo-knock");
    // Aimed steeply up so the first launch keeps Spirit Warrior airborne past the 0.8 s cooldown.
    act(f, { feetBlast: true, aim: { ...AIM_PLUS_Z, direction: { x: 0, y: 0.8, z: 0.6 } } });
    actFor(f, 0.85);
    expect(f.sim.state.grounded).toBe(false);
    const events = act(f, { feetBlast: true });
    expect(events.feetBlast).toBeDefined();
    expect(f.combat.ki?.ki).toBeCloseTo(KI_MAX - 2 * FEET_BLAST_COST, -1);
  });

  it("its flash takes a little HP from a Brute right next to the feet, once, and less than a wave", async () => {
    const f = await fight({ x: 0, z: 1.6 }, "combo-knock");
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp);
    const events = act(f, { feetBlast: true, aim: { ...AIM_PLUS_Z, direction: { x: 0, y: 0, z: -1 } } });
    expect(events.feetBlast?.hits).toBe(1);
    actFor(f, 0.5);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp - FEET_FLASH_DAMAGE);
    expect(FEET_FLASH_DAMAGE).toBeLessThan(WAVE_DAMAGE);
  });

  it("its flash does not reach a Brute a few metres away", async () => {
    const f = await fight({ x: 0, z: 6 }, "combo-knock");
    const events = act(f, { feetBlast: true, aim: { ...AIM_PLUS_Z, direction: { x: 0, y: 0, z: -1 } } });
    expect(events.feetBlast?.hits).toBe(0);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp);
  });

  it("does nothing while charging (criterion 5)", async () => {
    const f = await fight({ x: 30, z: -30 }, "combo-knock");
    actFor(f, 0.5, { charge: true });
    expect(f.combat.ki?.charging).toBe(true);
    const events = actFor(f, 0.2, { charge: true, feetBlast: true });
    expect(events.some((e) => e.feetBlast !== undefined)).toBe(false);
    expect(feetHeight(f)).toBeLessThan(0.05);
  });
});

describe("the Test Character (spec 007c criterion 7)", () => {
  it("Ctrl + Space does nothing", async () => {
    const f = await fight({ x: 30, z: -30 });
    const start = f.sim.state.position;
    const events = actFor(f, 0.5, { feetBlast: true });
    expect(events.some((e) => e.feetBlast !== undefined)).toBe(false);
    expect(f.sim.state.position.y).toBeCloseTo(start.y, 3);
    expect(f.sim.state.position.z).toBeCloseTo(start.z, 3);
  });
});
