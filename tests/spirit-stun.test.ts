/** Spec 007a-2 in the fight: Spirit Warrior's blows stun, blow 5 pushes a little, only Spirit Warrior stuns. */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { Combat, NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { PUNCH_REACH } from "../src/sim/combatConfig";
import { BRUTE } from "../src/sim/enemies/bruteTuning";
import { NINJA } from "../src/sim/enemies/ninjaTuning";
import { randomSpawnPoint } from "../src/sim/enemies/spawn";
import type { MoveSet } from "../src/sim/characters";
import type { Vec2 } from "../src/sim/movement";
import { NO_INPUT } from "../src/sim/input";
import type { Simulation } from "../src/sim/simulation";
import { getMoveStats } from "../src/sim/spiritConfig";
import { makeSim } from "./helpers";

const KNOCK_AWAY_STATS = getMoveStats("knockAway");

const AIM_AHEAD = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: 0, z: -1 } };
/** About 3 clicks a second (criterion 3). */
const STEADY_GAP = 1 / 3;
const FAR = { x: 45, z: 45 };

interface Fight {
  readonly sim: Simulation;
  readonly combat: Combat;
}

const flat = (a: { x: number; z: number }, b: { x: number; z: number }): number => Math.hypot(a.x - b.x, a.z - b.z);

/** A spawn picker that puts the first spawn at `spot`, later ones at random. */
function firstAt(spot: Vec2): (r: () => number, player: Vec2) => Vec2 {
  let first = true;
  return (r, player) => {
    if (!first) return randomSpawnPoint(r, player);
    first = false;
    return spot;
  };
}

/** The first Brute spawns at `brute`; with `ninja`, a Ninja fights too and first spawns there. */
async function fight(brute: Vec2, moves?: MoveSet, ninja?: Vec2): Promise<Fight> {
  const sim = await makeSim();
  let s = 7;
  const random = (): number => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
  const combat = new Combat(sim, {
    random,
    moves,
    pickSpawn: firstAt(brute),
    withNinja: ninja !== undefined,
    pickNinjaSpawn: ninja ? firstAt(ninja) : undefined,
  });
  return { sim, combat };
}

function act(f: Fight, action: Partial<CombatInput> = {}): CombatEvents {
  f.sim.step(NO_INPUT, FIXED_DT);
  return f.combat.step({ ...NO_ACTION, aim: AIM_AHEAD, ...action }, FIXED_DT);
}

/** Idle steps for `seconds`; calls `each` after every step. */
function wait(f: Fight, seconds: number, each: () => void = () => {}): void {
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    act(f);
    each();
  }
}

/** Blows 1 to `last` at about 3 clicks a second (the Brute spawned already). */
function chain(f: Fight, last: number): void {
  act(f, { punch: true });
  for (let blow = 2; blow <= last; blow++) {
    wait(f, STEADY_GAP - FIXED_DT);
    act(f, { punch: true });
  }
}

describe("blows stun (behaviour 1, criteria 1 to 4)", () => {
  it("a landed blow shows the Brute stunned at once; it does not move while stunned", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    act(f); // the Brute spawns
    act(f, { punch: true });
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
    act(f, { punch: true });
    expect(f.combat.brute?.stunned).toBe(true);
    let struck = false;
    for (let i = 0; i < Math.round(0.5 / FIXED_DT) && f.combat.brute?.stunned; i++) struck = act(f).struck || struck;
    expect(struck).toBe(false);
    expect(f.combat.health.hp).toBe(hp);
  });

  it("clicking about 3 times a second keeps it stunned from blow 1 through blow 4 with no gap", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    act(f);
    act(f, { punch: true });
    for (let blow = 2; blow <= 4; blow++) {
      wait(f, STEADY_GAP - FIXED_DT, () => expect(f.combat.brute?.stunned).toBe(true));
      expect(act(f, { punch: true }).blow).toBe(blow);
      expect(f.combat.brute?.stunned).toBe(true);
    }
    wait(f, STEADY_GAP - FIXED_DT, () => expect(f.combat.brute?.stunned).toBe(true));
  });

  it("after the last blow, stunned turns no within 1 s and the Brute fights again", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    act(f);
    act(f, { punch: true });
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
    expect(act(f, { punch: true }).punchHit).toBe(true);
    expect(f.combat.ninja?.stunned).toBe(true);
    const at = f.combat.ninja!.position;
    wait(f, 0.3);
    expect(f.combat.ninja?.stunned).toBe(true);
    expect(flat(f.combat.ninja!.position, at)).toBeLessThan(0.01);
  });
});

describe("blow 5 pushes a little (behaviour 2, criterion 5)", () => {
  it("ends the stun and pushes the Brute just out of reach, clearly less than a knock-away", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    act(f);
    chain(f, 4);
    wait(f, STEADY_GAP - FIXED_DT);
    const at = f.combat.brute!.position;
    expect(act(f, { punch: true }).blow).toBe(5);
    expect(f.combat.brute?.stunned).toBe(false);
    expect(f.combat.brute?.knocked).toBe(true);
    for (let i = 0; i < Math.round(2 / FIXED_DT) && f.combat.brute?.knocked; i++) {
      act(f);
      expect(f.combat.brute?.stunned).toBe(false);
    }
    expect(f.combat.brute?.knocked).toBe(false);
    const pushed = flat(f.combat.brute!.position, at);
    expect(pushed).toBeGreaterThan(1);
    expect(pushed).toBeLessThan(KNOCK_AWAY_STATS.distance / 2);
    expect(flat(f.combat.brute!.position, f.sim.state.position) - BRUTE.radius).toBeGreaterThan(PUNCH_REACH);
  });

  it("reading 6: a finisher right after blow 5, standing still, misses: the Brute is already out of reach", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    act(f);
    chain(f, 4);
    wait(f, STEADY_GAP - FIXED_DT);
    expect(act(f, { punch: true }).blow).toBe(5);
    const hp = f.combat.brute!.hp;
    const out = act(f, { slash: true });
    expect(out.finisher).toBe(true);
    expect(out.punchHit).toBe(false);
    expect(f.combat.brute!.hp).toBe(hp);
  });
});

describe("only Spirit Warrior's blows stun (behaviour 3, criteria 6 and 7)", () => {
  it("a knock-away on a stunned Brute ends the stun and pushes it as in 007a", async () => {
    const f = await fight({ x: 0, z: -1.5 }, "combo-knock");
    act(f);
    act(f, { punch: true });
    expect(f.combat.brute?.stunned).toBe(true);
    const at = f.combat.brute!.position;
    act(f, { slash: true });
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
