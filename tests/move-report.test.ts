/** Spec 008d reading 12: the game's simulation reports which move Spirit Warrior plays, checked in real fights. */
import { describe, expect, it } from "vitest";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { Combat, NO_ACTION, type CombatInput } from "../src/sim/combat";
import { FIXED_DT } from "../src/sim/config";
import { NO_INPUT } from "../src/sim/input";
import type { Vec2 } from "../src/sim/movement";
import type { Simulation } from "../src/sim/simulation";
import { getMoveStats } from "../src/sim/spiritConfig";
import { makeSim } from "./helpers";

const BLOW_STATS = getMoveStats("blow");

const AIM_AHEAD = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: 0, z: -1 } };
const LONGEST_WAIT_SECONDS = 10;

interface Fight {
  readonly sim: Simulation;
  readonly combat: Combat;
}

async function fight(brute: Vec2): Promise<Fight> {
  const { jumpHeight, runSpeed, moves } = SPIRIT_WARRIOR.kit;
  const sim = await makeSim({ jumpHeight, runSpeed });
  return { sim, combat: new Combat(sim, { random: () => 0.5, moves, pickSpawn: () => brute }) };
}

/** One game step, in the order the game's own loop uses; returns the move reported after it. */
function act({ sim, combat }: Fight, action: Partial<CombatInput> = {}): string {
  const input = { ...NO_ACTION, aim: AIM_AHEAD, ...action };
  sim.step(combat.beforeStep(NO_INPUT, input), FIXED_DT);
  combat.step(input, FIXED_DT);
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

  it("five combo blows read right, left, right, left, right, and end by themselves", async () => {
    const f = await fight({ x: 0, z: 20 });
    act(f);
    const blows = Array.from({ length: 5 }, () => {
      const name = act(f, { punch: true });
      expect(f.combat.move.progress).toBe(0);
      wait(f, BLOW_STATS.blowTime);
      return name;
    });
    expect(blows).toEqual(["punch-right", "punch-left", "punch-right", "punch-left", "punch-right"]);
    wait(f, 0.2);
    expect(f.combat.move.name).toBe("none");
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
    const { jumpHeight, runSpeed, moves } = SPIRIT_WARRIOR.kit;
    const sim = await makeSim({ jumpHeight, runSpeed });
    const f = { sim, combat: new Combat(sim, { random: () => 0.5, moves, withNinja: enemy === "ninja", pickSpawn: () => ({ x: 0, z: -3 }) }) };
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
