/** Spec 008d reading 12: the game's simulation reports which move Spirit Warrior plays, checked in real fights. */
import { describe, expect, it } from "vitest";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { NO_ACTION, type CombatInput } from "../src/sim/combat";
import { FIXED_DT } from "../src/sim/config";
import type { Vec2 } from "../src/sim/movement";
import { getMoveStats, STRIKES } from "../src/sim/spiritConfig";
import { gameStep, startFight, type Fight } from "./fightSetup";


const AIM_AHEAD = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: 0, z: -1 } };
const LONGEST_WAIT_SECONDS = 10;

const { jumpHeight, runSpeed, moves } = SPIRIT_WARRIOR.kit;

/** Every Brute spawns at `brute`. */
function fight(brute: Vec2): Promise<Fight> {
  return startFight({ random: () => 0.5, brute: () => brute, moves, body: { jumpHeight, runSpeed } });
}

/** One game step, in the order the game's own loop uses; returns the move reported after it. */
function act({ sim, combat }: Fight, action: Partial<CombatInput> = {}): string {
  gameStep({ sim, combat }, { ...NO_ACTION, aim: AIM_AHEAD, ...action });
  return combat.move.name;
}

function wait(f: Fight, seconds: number): void {
  for (let i = 0; i < Math.ceil(seconds / FIXED_DT); i++) act(f);
}

describe("spec 008d reading 12: the move comes from the fight itself", () => {
  it("reads none while he only stands", async () => {
    const f = await fight({ x: 0, z: 20 });
    expect(act(f)).toBe("none");
    expect(f.combat.move).toEqual({ name: "none", progress: null });
  });

  it("the four strikes read swing, liver, elbow, kick from the click on, and end by themselves (spec 015a reading 16)", async () => {
    const f = await fight({ x: 0, z: 20 });
    act(f);
    const strikes = STRIKES.map((strike) => {
      const name = act(f, { punch: true });
      expect(f.combat.move.progress).toBe(0);
      wait(f, getMoveStats(strike).next);
      return name;
    });
    expect(strikes).toEqual([...STRIKES]);
    wait(f, getMoveStats("kick").guard);
    expect(f.combat.move.name).toBe("none");
  });

  it("he turns to the way the camera looks from the start of a strike until it lands (spec 015a reading 14)", async () => {
    const f = await fight({ x: 0, z: 20 });
    act(f);
    expect(f.combat.strikeAims).toBe(false);
    act(f, { punch: true });
    expect(f.combat.strikeAims).toBe(true);
    wait(f, getMoveStats("swing").lands);
    expect(f.combat.strikeAims).toBe(false);
    expect(f.combat.move.name).toBe("swing");
  });

  it("the feet beam reads superman from its first step until it stops", async () => {
    const f = await fight({ x: 0, z: 20 });
    act(f);
    expect(act(f, { feetBeamPressed: true, feetBeamHeld: true })).toBe("superman");
    expect(act(f, { feetBeamHeld: true })).toBe("superman");
    expect(act(f)).toBe("none");
  });

  it("a pin reads pinned for as long as the Brute holds him", async () => {
    const f = await fight({ x: 10, z: 0 });
    const seen: { move: string; pinned: boolean }[] = [];
    for (let i = 0; i < LONGEST_WAIT_SECONDS / FIXED_DT; i++) seen.push({ move: act(f), pinned: f.sim.state.pinned });
    expect(seen.some((s) => s.pinned)).toBe(true);
    expect(seen.filter((s) => s.pinned !== (s.move === "pinned"))).toEqual([]);
  });
});

describe("spec 008d criterion 19: the fight reports every hit he takes", () => {
  const hurtBy = async (enemy: "brute" | "ninja"): Promise<void> => {
    const ninja = enemy === "ninja" ? "random" : undefined;
    const f = await startFight({ random: () => 0.5, brute: () => ({ x: 0, z: -3 }), moves, ninja, body: { jumpHeight, runSpeed } });
    act(f, enemy === "brute" ? {} : { togglePause: true, erase: true });
    expect(f.combat.hitsTaken).toBe(0);
    for (let i = 0; i < (3 * LONGEST_WAIT_SECONDS) / FIXED_DT; i++) {
      const [hp, hits] = [f.combat.health.hp, f.combat.hitsTaken];
      act(f);
      if (f.combat.health.hp >= hp) {
        expect(f.combat.hitsTaken).toBe(hits);
        continue;
      }
      expect(f.combat.hitsTaken).toBeGreaterThan(hits);
      return;
    }
    throw new Error("nobody hit him");
  };

  it("counts the Brute's blow", () => hurtBy("brute"));
  it("counts a hit of the Ninja", () => hurtBy("ninja"));
});
