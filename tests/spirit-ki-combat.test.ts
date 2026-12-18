/** Spec 007b (DRAFT) in the fight: ki, the ki blast and the energy wave on real Enemies; the Test Character is unchanged. */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { Combat, NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { BRUTE } from "../src/sim/enemies/bruteTuning";
import { randomSpawnPoint } from "../src/sim/enemies/spawn";
import type { MoveSet } from "../src/sim/characters";
import type { Vec2 } from "../src/sim/movement";
import { NO_INPUT, type SimInput } from "../src/sim/input";
import type { Simulation } from "../src/sim/simulation";
import { getMoveStats, getSpiritStats } from "../src/sim/spiritConfig";
import { makeSim } from "./helpers";

const WAVE_STATS = getMoveStats("wave");
const SPIRIT_STATS = getSpiritStats();
const KI_BLAST_STATS = getMoveStats("kiBlast");

const AIM_AHEAD = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: 0, z: -1 } };

interface Fight {
  readonly sim: Simulation;
  readonly combat: Combat;
}

async function fight(spot: Vec2, moves?: MoveSet): Promise<Fight> {
  const sim = await makeSim();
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
  return { sim, combat };
}

function act(f: Fight, action: Partial<CombatInput> = {}, move: SimInput = NO_INPUT): CombatEvents {
  f.sim.step(move, FIXED_DT);
  return f.combat.step({ ...NO_ACTION, aim: AIM_AHEAD, ...action }, FIXED_DT);
}

/** Steps for `seconds` with the same input; returns every step's events. */
function actFor(f: Fight, seconds: number, action: Partial<CombatInput> = {}, move: SimInput = NO_INPUT): CombatEvents[] {
  const all: CombatEvents[] = [];
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) all.push(act(f, action, move));
  return all;
}

/** Spends ki with waves (with their cooldowns) until less than one wave is left. */
function drainKi(f: Fight): void {
  for (let i = 0; i < 10 && (f.combat.ki?.ki ?? 0) >= WAVE_STATS.cost; i++) {
    act(f, { ctrlLeft: true, aim: { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: 1, z: 0 } } });
    actFor(f, 0.7);
  }
}

describe("ki bar in the fight (spec 007b behaviour 1)", () => {
  it("Spirit Warrior starts with full ki; the Test Character has none", async () => {
    expect((await fight({ x: 0, z: 20 }, "combo-knock")).combat.ki?.ki).toBe(SPIRIT_STATS.kiMax);
    expect((await fight({ x: 0, z: 20 })).combat.ki).toBeNull();
  });

  it("holding C standing still charges; walking stops the charge", async () => {
    const f = await fight({ x: 0, z: 25 }, "combo-knock");
    drainKi(f);
    actFor(f, 0.5);
    const before = f.combat.ki?.ki ?? 0;
    actFor(f, 1, { charge: true });
    expect(f.combat.ki?.charging).toBe(true);
    const charged = (f.combat.ki?.ki ?? 0) - before;
    expect(charged).toBeGreaterThan(20);
    act(f, { charge: true }, { ...NO_INPUT, forward: true });
    actFor(f, 0.3, { charge: true }, { ...NO_INPUT, forward: true });
    expect(f.combat.ki?.charging).toBe(false);
  });

  it("a blow that hits a Brute gives ki; one that hits nothing does not", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    drainKi(f);
    const before = f.combat.ki?.ki ?? 0;
    act(f, { punch: true });
    expect((f.combat.ki?.ki ?? 0) - before).toBeGreaterThanOrEqual(SPIRIT_STATS.kiPerMeleeHit);
    const far = await fight({ x: 0, z: 20 }, "combo-knock");
    drainKi(far);
    const farBefore = far.combat.ki?.ki ?? 0;
    act(far, { punch: true });
    expect((far.combat.ki?.ki ?? 0) - farBefore).toBeLessThan(1);
  });
});

describe("charging blocks attacks in the fight (spec 007b v7 reading 2)", () => {
  it("while charging, clicks, Q and Ctrl + left click do nothing; letting go of C fights again", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    act(f);
    // A calm Brute, so its own punches do not knock Spirit Warrior out of the charge.
    expect(f.combat.holdEnemy("brute", true)).toBe(true);
    actFor(f, 0.5, { charge: true });
    expect(f.combat.ki?.charging).toBe(true);
    const blocked = [
      ...actFor(f, 0.2, { charge: true, punch: true }),
      ...actFor(f, 0.2, { charge: true, slash: true }),
      ...actFor(f, 0.2, { charge: true, kiBlast: true }),
      ...actFor(f, 0.2, { charge: true, ctrlLeft: true }),
    ];
    expect(f.combat.ki?.charging).toBe(true);
    expect(blocked.some((e) => e.blow !== undefined || e.kiBlastFired === true || e.wave !== undefined)).toBe(false);
    expect(f.combat.kiBlasts.length).toBe(0);
    expect(f.combat.comboCount).toBe(0);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp);
    act(f, { punch: true });
    expect(f.combat.brute?.hp).toBeLessThan(BRUTE.maxHp);
  });
});

describe("ki blast in the fight (spec 007b behaviour 2)", () => {
  it("Q sends a blast that hits a Brute ahead for its damage and costs no ki", async () => {
    const f = await fight({ x: 0, z: -10 }, "combo-knock");
    act(f);
    const ki = f.combat.ki?.ki;
    const events = act(f, { kiBlast: true });
    expect(events.kiBlastFired).toBe(true);
    expect(f.combat.kiBlasts.length).toBe(1);
    expect(f.combat.ki?.ki).toBe(ki);
    const later = actFor(f, 1);
    expect(later.some((e) => e.kiBlastHitAt)).toBe(true);
    expect(f.combat.kiBlasts.length).toBe(0);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp - KI_BLAST_STATS.damage);
  });
});

describe("energy wave in the fight (spec 007b behaviour 3)", () => {
  it("Ctrl + left click hits the Brute ahead hard, costs ki and throws no blow", async () => {
    const f = await fight({ x: 0, z: -10 }, "combo-knock");
    act(f);
    const events = act(f, { ctrlLeft: true, punch: false });
    expect(events.wave?.hit).toBe(true);
    expect(events.blow).toBeUndefined();
    expect(f.combat.comboCount).toBe(0);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp - WAVE_STATS.damage);
    expect(WAVE_STATS.damage).toBeGreaterThan(KI_BLAST_STATS.damage);
    expect(f.combat.ki?.ki ?? 0).toBeLessThan(SPIRIT_STATS.kiMax - WAVE_STATS.cost + 1);
  });

  it("with too little ki nothing fires and ki does not drop", async () => {
    const f = await fight({ x: 0, z: -10 }, "combo-knock");
    drainKi(f);
    const hp = f.combat.brute?.hp;
    const before = f.combat.ki?.ki ?? 0;
    const events = act(f, { ctrlLeft: true });
    expect(events.wave).toBeUndefined();
    expect(f.combat.ki?.ki ?? 0).toBeGreaterThanOrEqual(before);
    expect(f.combat.brute?.hp).toBe(hp);
  });
});

describe("the Test Character (spec 007b criterion 7)", () => {
  it("Q and C do nothing; Ctrl + left click does not punch (spec 007a-3 reading 14 and criterion 5)", async () => {
    const f = await fight({ x: 0, z: -1.5 });
    const events = act(f, { kiBlast: true, charge: true });
    expect(events.kiBlastFired).toBeUndefined();
    expect(f.combat.kiBlasts.length).toBe(0);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp);
    const clicked = act(f, { ctrlLeft: true });
    expect(clicked.punched).toBe(false);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp);
  });
});
