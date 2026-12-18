/**
 * Spec 011 criterion 3 (reviewer's list item 6): one fight setup for the fight tests, stepping in the game's own order.
 * Each test file keeps its own choices (random numbers, body, spawn spots, aim, warm-up); only the setup and the step are shared.
 */
import { FIXED_DT } from "../src/sim/config";
import { Combat, type CombatEvents, type CombatInput } from "../src/sim/combat";
import type { MoveSet } from "../src/sim/characters";
import { randomSpawnPoint } from "../src/sim/enemies/spawn";
import { NO_INPUT, type SimInput } from "../src/sim/input";
import type { Vec2 } from "../src/sim/movement";
import type { Simulation, SimulationOptions } from "../src/sim/simulation";
import { makeSim } from "./helpers";

export interface Fight {
  readonly sim: Simulation;
  readonly combat: Combat;
}

export type SpawnPicker = (r: () => number, player: Vec2) => Vec2;

export interface FightSetup {
  /** The random numbers the fight draws from: `seeded(7)` or a constant, as each file chose. */
  readonly random: () => number;
  /** A spot: the first Brute spawns there and later ones at random. Or a picker of its own. */
  readonly brute: Vec2 | SpawnPicker;
  /** The Character's moves; the Test Character's when left out. */
  readonly moves?: MoveSet;
  /** A Ninja fights too: "random" spawns it as the game does; a spot is where it first spawns. */
  readonly ninja?: Vec2 | "random";
  /** The Character's body (jump and run); the Test Character's when left out. */
  readonly body?: SimulationOptions;
}

/** The same small generator the fight tests always used: deterministic, from one seed. */
export function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/** The first spawn at `spot`, later ones at random. */
export function firstAt(spot: Vec2): SpawnPicker {
  let first = true;
  return (r, player) => {
    if (!first) return randomSpawnPoint(r, player);
    first = false;
    return spot;
  };
}

export async function startFight(setup: FightSetup): Promise<Fight> {
  const sim = await makeSim(setup.body);
  const { ninja } = setup;
  const combat = new Combat(sim, {
    random: setup.random,
    moves: setup.moves,
    pickSpawn: typeof setup.brute === "function" ? setup.brute : firstAt(setup.brute),
    withNinja: ninja !== undefined,
    pickNinjaSpawn: ninja === undefined || ninja === "random" ? undefined : firstAt(ninja),
  });
  return { sim, combat };
}

/** One game step, in the order of the game's own loop (main.ts): the move keys pass through the fight, then both step. */
export function gameStep({ sim, combat }: Fight, actions: CombatInput, move: SimInput = NO_INPUT): CombatEvents {
  sim.step(combat.runOver ? { ...NO_INPUT, yaw: move.yaw } : combat.beforeStep(move, actions), FIXED_DT);
  return combat.step(actions, FIXED_DT);
}
