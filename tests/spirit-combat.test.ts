/** Spec 007a and 015a in the fight: Spirit Warrior's strikes and knock-away hit real Enemies; the Test Character is unchanged. */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { BRUTE } from "../src/sim/enemies/bruteTuning";
import type { MoveSet } from "../src/sim/characters";
import type { Vec2 } from "../src/sim/movement";
import { getMoveStats } from "../src/sim/spiritConfig";
import { gameStep, seeded, startFight, type Fight } from "./fightSetup";

const SWING = getMoveStats("swing");
const COMBO_STATS = getMoveStats("combo");
const KNOCK_AWAY_STATS = getMoveStats("knockAway");
const FINISHER_STATS = getMoveStats("finisher");

const AIM_AHEAD = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: 0, z: -1 } };

/** The first Brute spawns at `spot` (a fixed seed, like combat.test.ts); `moves` picks the Character's moves. */
function fight(spot: Vec2, moves?: MoveSet): Promise<Fight> {
  return startFight({ random: seeded(7), brute: spot, moves });
}

function act(f: Fight, action: Partial<CombatInput> = {}): CombatEvents {
  return gameStep(f, { ...NO_ACTION, aim: AIM_AHEAD, ...action });
}

function wait(f: Fight, seconds: number): void {
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) act(f);
}

/** A left click, then the steps until its strike lands (spec 015a); returns the events of the landing step. */
function landStrike(f: Fight): CombatEvents {
  act(f, { punch: true });
  for (let i = 0; i < Math.round(1 / FIXED_DT); i++) {
    const events = act(f);
    if (events.blow !== undefined) return events;
  }
  throw new Error("the strike never landed");
}

describe("Spirit Warrior's strikes (spec 015a)", () => {
  it("a left click takes the strike's damage from a Brute in reach when it lands, and counts the combo at once", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    const events = landStrike(f);
    expect(events.blow).toBe(1);
    expect(events.punchHit).toBe(true);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp - SWING.damage);
    expect(f.combat.comboCount).toBe(1);
    expect(landStrike(f).blow).toBe(2);
    expect(f.combat.comboCount).toBe(2);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp - SWING.damage - getMoveStats("liver").damage);
  });

  it("a strike with nobody in reach still counts", async () => {
    const f = await fight({ x: 0, z: 20 }, "combo-knock");
    const events = landStrike(f);
    expect(events.blow).toBe(1);
    expect(events.punchHit).toBe(false);
    expect(f.combat.comboCount).toBe(1);
  });

  it("the combo count goes back to 0 after a pause", async () => {
    const f = await fight({ x: 0, z: 20 }, "combo-knock");
    act(f, { punch: true });
    wait(f, SWING.guard + COMBO_STATS.pause + 0.1);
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

  it("straight after a landed strike it is the finisher: 20 damage, and the combo count goes to 0", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    landStrike(f);
    const events = act(f, { slash: true });
    expect(events.finisher).toBe(true);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp - SWING.damage - FINISHER_STATS.damage);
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
