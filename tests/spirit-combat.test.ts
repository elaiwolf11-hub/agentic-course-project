/** Spec 007a in the fight: Spirit Warrior's blows and knock-away hit real Enemies; the Test Character is unchanged. */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { Combat, NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { BRUTE } from "../src/sim/enemies/bruteTuning";
import { randomSpawnPoint } from "../src/sim/enemies/spawn";
import type { MoveSet } from "../src/sim/characters";
import type { Vec2 } from "../src/sim/movement";
import { NO_INPUT } from "../src/sim/input";
import type { Simulation } from "../src/sim/simulation";
import { getMoveStats } from "../src/sim/spiritConfig";
import { makeSim } from "./helpers";

const BLOW_STATS = getMoveStats("blow");
const KNOCK_AWAY_STATS = getMoveStats("knockAway");
const FINISHER_STATS = getMoveStats("finisher");

const AIM_AHEAD = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: 0, z: -1 } };

interface Fight {
  readonly sim: Simulation;
  readonly combat: Combat;
}

/** The first Brute spawns at `spot` (a fixed seed, like combat.test.ts); `moves` picks the Character's moves. */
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

function act(f: Fight, action: Partial<CombatInput> = {}): CombatEvents {
  f.sim.step(NO_INPUT, FIXED_DT);
  return f.combat.step({ ...NO_ACTION, aim: AIM_AHEAD, ...action }, FIXED_DT);
}

function wait(f: Fight, seconds: number): void {
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) act(f);
}

describe("Spirit Warrior's blows (criteria 1 and 2)", () => {
  it("a left click takes a blow's damage from a Brute in reach and counts the combo", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    const events = act(f, { punch: true });
    expect(events.blow).toBe(1);
    expect(events.punchHit).toBe(true);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp - BLOW_STATS.damage);
    expect(f.combat.comboCount).toBe(1);
    wait(f, BLOW_STATS.blowTime);
    act(f, { punch: true });
    expect(f.combat.comboCount).toBe(2);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp - 2 * BLOW_STATS.damage);
  });

  it("a blow with nobody in reach still counts", async () => {
    const f = await fight({ x: 0, z: 20 }, "combo-knock");
    const events = act(f, { punch: true });
    expect(events.blow).toBe(1);
    expect(events.punchHit).toBe(false);
    expect(f.combat.comboCount).toBe(1);
  });

  it("the combo count goes back to 0 after a pause", async () => {
    const f = await fight({ x: 0, z: 20 }, "combo-knock");
    act(f, { punch: true });
    wait(f, 1);
    expect(f.combat.comboCount).toBe(0);
  });
});

describe("Spirit Warrior's knock-away (criteria 3, 5 and 6)", () => {
  it("a right click damages the Brute, knocks it away several metres, and launches no crescent", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    act(f); // the Brute spawns
    const before = f.combat.brute?.position;
    const events = act(f, { slash: true });
    expect(events.knockAway).toBe(true);
    expect(events.slashLaunched).toBe(false);
    expect(f.combat.slashes).toHaveLength(0);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp - KNOCK_AWAY_STATS.damage);
    expect(f.combat.brute?.knocked).toBe(true);
    if (!before) throw new Error("no Brute");
    let farthest = 0; // the Brute chases back once the push is over, so take the farthest point
    for (let i = 0; i < Math.round(1.5 / FIXED_DT); i++) {
      act(f);
      farthest = Math.max(farthest, before.z - (f.combat.brute?.position.z ?? before.z));
    }
    expect(f.combat.brute?.knocked).toBe(false);
    expect(farthest).toBeGreaterThan(4); // pushed along -z, away from the Character at the origin
  });

  it("straight after a blow it is the finisher: 20 damage, and the combo count goes to 0", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    act(f, { punch: true });
    const events = act(f, { slash: true });
    expect(events.finisher).toBe(true);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp - BLOW_STATS.damage - FINISHER_STATS.damage);
    expect(f.combat.comboCount).toBe(0);
  });
});

describe("the Test Character keeps today's moves (criterion 8)", () => {
  it("punches for 10 and slashes; the combo count stays 0 and nothing is knocked", async () => {
    const f = await fight({ x: 0, z: -1.5 });
    act(f, { punch: true });
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp - 10);
    expect(f.combat.comboCount).toBe(0);
    const slash = act(f, { slash: true });
    expect(slash.slashLaunched).toBe(true);
    expect(f.combat.brute?.knocked).toBe(false);
  });

  it("names the same moves when the Test Character's move set is passed", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "punch-slash");
    act(f, { punch: true });
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp - 10);
    expect(act(f, { slash: true }).slashLaunched).toBe(true);
  });
});
