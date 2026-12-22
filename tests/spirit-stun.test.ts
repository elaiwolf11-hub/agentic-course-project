/** Spec 007a-2 and 015a in the fight: Spirit Warrior's strikes 1 to 3 stun, the kick throws, only Spirit Warrior stuns. */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { PUNCH_REACH } from "../src/sim/combatConfig";
import { NINJA } from "../src/sim/enemies/ninjaTuning";
import type { MoveSet } from "../src/sim/characters";
import type { Vec2 } from "../src/sim/movement";
import { gameStep, seeded, startFight, type Fight } from "./fightSetup";

const AIM_AHEAD = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: 0, z: -1 } };
/** About 3 clicks a second (criterion 3). */
const STEADY_GAP = 1 / 3;
const FAR = { x: 45, z: 45 };

const flat = (a: { x: number; z: number }, b: { x: number; z: number }): number => Math.hypot(a.x - b.x, a.z - b.z);

/** The first Brute spawns at `brute`; with `ninja`, a Ninja fights too and first spawns there. */
function fight(brute: Vec2, moves?: MoveSet, ninja?: Vec2): Promise<Fight> {
  return startFight({ random: seeded(7), brute, moves, ninja });
}

function act(f: Fight, action: Partial<CombatInput> = {}): CombatEvents {
  return gameStep(f, { ...NO_ACTION, aim: AIM_AHEAD, ...action });
}

/** Idle steps for `seconds`; calls `each` after every step. */
function wait(f: Fight, seconds: number, each: () => void = () => {}): void {
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    act(f);
    each();
  }
}

/** A left click, then the steps until its strike lands; returns the events of the landing step. */
function land(f: Fight): CombatEvents {
  act(f, { punch: true });
  for (let i = 0; i < Math.round(1 / FIXED_DT); i++) {
    const events = act(f);
    if (events.blow !== undefined) return events;
  }
  throw new Error("the strike never landed");
}

describe("strikes 1 to 3 stun (007a-2 behaviour 1, 015a criterion 5)", () => {
  it("a landed blow shows the Brute stunned at once; it does not move while stunned", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    act(f); // the Brute spawns
    land(f);
    expect(f.combat.brute?.stunned).toBe(true);
    const at = f.combat.brute!.position;
    wait(f, 0.4, () => {
      if (f.combat.brute?.stunned) expect(flat(f.combat.brute.position, at)).toBeLessThan(0.01);
    });
    expect(f.combat.brute?.stunned).toBe(true);
  });

  it("a Brute hit while winding up does not strike: the Character loses no HP", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    for (let i = 0; i < 120 && f.combat.brute?.state !== "winding up"; i++) act(f);
    expect(f.combat.brute?.state).toBe("winding up");
    const hp = f.combat.health.hp;
    land(f);
    expect(f.combat.brute?.stunned).toBe(true);
    let struck = false;
    for (let i = 0; i < Math.round(0.5 / FIXED_DT) && f.combat.brute?.stunned; i++) struck = act(f).struck || struck;
    expect(struck).toBe(false);
    expect(f.combat.health.hp).toBe(hp);
  });

  it("clicking about 3 times a second keeps it stunned from strike 1 until the kick lands, with no gap", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    act(f);
    land(f);
    const landed: number[] = [];
    for (let i = 0; i < Math.round(2 / FIXED_DT) && !landed.includes(4); i++) {
      expect(f.combat.brute?.stunned).toBe(true);
      const { blow } = act(f, { punch: i % Math.round(STEADY_GAP / FIXED_DT) === 0 });
      if (blow !== undefined) landed.push(blow);
    }
    expect(landed).toEqual([2, 3, 4]);
  });

  it("after the last strike, stunned turns no within 1 s and the Brute fights again", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    act(f);
    land(f);
    let t = 0;
    while (f.combat.brute?.stunned && t < 2) {
      act(f);
      t += FIXED_DT;
    }
    expect(f.combat.brute?.stunned).toBe(false);
    expect(t).toBeLessThan(1);
    let attacked = false;
    for (let i = 0; i < Math.round(1.5 / FIXED_DT) && !attacked; i++) {
      act(f);
      attacked = f.combat.brute?.state === "winding up";
    }
    expect(attacked).toBe(true);
  });

  it("a blow stuns a Ninja too", async () => {
    const f = await fight(FAR, "combo-knock", { x: 0, z: -1.5 });
    act(f); // the Ninja spawns
    expect(f.combat.ninja).not.toBeNull();
    expect(flat(f.combat.ninja!.position, f.sim.state.position)).toBeLessThan(PUNCH_REACH + NINJA.radius);
    f.combat.holdEnemy("ninja", true); // it stays until the strike lands
    expect(land(f).punchHit).toBe(true);
    expect(f.combat.ninja?.stunned).toBe(true);
    const at = f.combat.ninja!.position;
    wait(f, 0.3);
    expect(f.combat.ninja?.stunned).toBe(true);
    expect(flat(f.combat.ninja!.position, at)).toBeLessThan(0.01);
  });
});

describe("the kick throws instead (015a criterion 6)", () => {
  it("ends the stun and sends the Brute flying", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    act(f);
    for (const blow of [1, 2, 3]) expect(land(f).blow).toBe(blow);
    expect(f.combat.brute?.stunned).toBe(true);
    expect(land(f).blow).toBe(4);
    expect(f.combat.brute?.stunned).toBe(false);
    expect(f.combat.brute?.knocked).toBe(true);
  });
});

describe("only Spirit Warrior's blows stun (behaviour 3, criteria 6 and 7)", () => {
  it("a right click's kick on a stunned Brute ends the stun and pushes it as in 007a", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    act(f);
    land(f);
    expect(f.combat.brute?.stunned).toBe(true);
    const at = f.combat.brute!.position;
    act(f, { slash: true });
    for (let i = 0; i < 1 / FIXED_DT && act(f).blow === undefined; i++); // spec 015a: the kick lands a moment after the click
    expect(f.combat.brute?.stunned).toBe(false);
    expect(f.combat.brute?.knocked).toBe(true);
    let farthest = 0;
    for (let i = 0; i < Math.round(1.5 / FIXED_DT); i++) {
      act(f);
      farthest = Math.max(farthest, flat(f.combat.brute!.position, at));
    }
    expect(f.combat.brute?.knocked).toBe(false);
    expect(farthest).toBeGreaterThan(4);
  });

  it("the Test Character's punch and slash never stun", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "punch-slash");
    act(f);
    const hp = f.combat.brute!.hp;
    act(f, { punch: true });
    expect(f.combat.brute!.hp).toBeLessThan(hp);
    expect(f.combat.brute?.stunned).toBe(false);
    act(f, { slash: true });
    wait(f, 0.5, () => expect(f.combat.brute?.stunned ?? false).toBe(false));
  });
});
