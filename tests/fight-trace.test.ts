import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { Combat, NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { SPIRIT_WARRIOR, TEST_CHARACTER, type CharacterChoice } from "../src/sim/characters";
import { NO_INPUT, type SimInput } from "../src/sim/input";
import { makeSim } from "./helpers";

/**
 * Spec 011 criterion 1: the cleanup changes nothing in the fight. Each fighter plays one fixed script through every move, in
 * the order the game's own loop steps (main.ts), and every second of it is hashed. The expected hashes were recorded on
 * main 41354d5, before the cleanup, from this same file. Uses only the public fight API, which 41354d5 has too.
 */

const AHEAD = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: 0, z: -1 } };
const UP_AHEAD = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: Math.SQRT1_2, z: -Math.SQRT1_2 } };
const FORWARD: SimInput = { ...NO_INPUT, forward: true };
const STEPS_PER_HASH = 60;

/** One part of the script: `steps` steps with the same action, or a single press on the first step only. */
interface Part {
  readonly steps: number;
  readonly action?: Partial<CombatInput>;
  readonly once?: Partial<CombatInput>;
  readonly move?: SimInput;
}

const SPIRIT_SCRIPT: readonly Part[] = [
  { steps: 30 },
  { steps: 40, once: { ctrlLeft: true } },
  ...Array.from({ length: 5 }, (): Part => ({ steps: 18, once: { punch: true } })),
  { steps: 70, once: { slash: true } },
  ...Array.from({ length: 4 }, (): Part => ({ steps: 18, once: { punch: true } })),
  { steps: 70, once: { slash: true } },
  ...Array.from({ length: 6 }, (): Part => ({ steps: 25, once: { kiBlast: true } })),
  { steps: 15, once: { kiBlast: true, aim: { ...AHEAD, direction: { x: 0, y: -0.5, z: -0.866 } } } },
  { steps: 60, once: { ctrlLeft: true } },
  { steps: 90, action: { charge: true } },
  { steps: 1, action: { feetBeamPressed: true, feetBeamHeld: true, aim: UP_AHEAD } },
  { steps: 100, action: { feetBeamHeld: true, aim: AHEAD } },
  { steps: 40, move: FORWARD },
  { steps: 1, action: { feetBeamPressed: true, feetBeamHeld: true }, move: FORWARD },
  { steps: 60, action: { feetBeamHeld: true }, move: FORWARD },
  { steps: 1800 },
];

const TEST_SCRIPT: readonly Part[] = [
  { steps: 30 },
  ...Array.from({ length: 4 }, (): Part => ({ steps: 30, once: { punch: true } })),
  ...Array.from({ length: 3 }, (): Part => ({ steps: 50, once: { slash: true } })),
  { steps: 40, move: FORWARD },
  { steps: 1800 },
];

/** FNV-1a, 32 bits: enough to tell two runs apart. */
function hash(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/** What one step shows: the events that happened, and where everyone is with how much life and ki. */
function snapshot(combat: Combat, sim: { state: { position: unknown; velocity: unknown } }, events: CombatEvents): unknown {
  const happened = Object.fromEntries(Object.entries(events).filter(([, v]) => v !== false && v !== null && v !== undefined));
  const enemy = (e: { position: unknown; hp: number } | null): unknown => (e ? [e.position, e.hp] : null);
  return [happened, sim.state.position, sim.state.velocity, enemy(combat.brute), enemy(combat.ninja), combat.ki?.ki ?? null, combat.move.name, combat.runOver];
}

interface Trace {
  readonly hashes: readonly string[];
  readonly seen: Readonly<Record<string, number>>;
}

async function play(fighter: CharacterChoice, script: readonly Part[]): Promise<Trace> {
  const { jumpHeight, runSpeed, moves } = fighter.kit;
  const sim = await makeSim({ jumpHeight, runSpeed });
  const combat = new Combat(sim, {
    random: () => 0.5,
    moves,
    withNinja: true,
    pickSpawn: () => ({ x: 0, z: -2 }),
    pickNinjaSpawn: () => ({ x: 4, z: -6 }),
  });
  const hashes: string[] = [];
  const seen: Record<string, number> = {};
  let chunk: unknown[] = [];
  for (const part of script) {
    for (let i = 0; i < part.steps; i++) {
      const actions = { ...NO_ACTION, aim: AHEAD, ...part.action, ...(i === 0 ? part.once : {}) };
      const move = part.move ?? NO_INPUT;
      // main.ts: the same order and the same Run-over branch as the game's own loop.
      sim.step(combat.runOver ? { ...NO_INPUT, yaw: move.yaw } : combat.beforeStep(move, actions), FIXED_DT);
      const events = combat.step(actions, FIXED_DT);
      for (const [name, v] of Object.entries(events)) if (v !== false && v !== null && v !== undefined) seen[name] = (seen[name] ?? 0) + 1;
      chunk.push(snapshot(combat, sim, events));
      if (chunk.length === STEPS_PER_HASH) {
        hashes.push(hash(JSON.stringify(chunk)));
        chunk = [];
      }
    }
  }
  if (chunk.length > 0) hashes.push(hash(JSON.stringify(chunk)));
  return { hashes, seen };
}

describe("spec 011 criterion 1: the fight plays exactly as on main 41354d5", () => {
  it("Spirit Warrior's fight, every move, second by second", async () => {
    const trace = await play(SPIRIT_WARRIOR, SPIRIT_SCRIPT);
    await expect(JSON.stringify(trace, null, 1)).toMatchFileSnapshot("./__traces__/spirit-warrior.json");
  });

  it("the Test Character's fight, second by second", async () => {
    const trace = await play(TEST_CHARACTER, TEST_SCRIPT);
    await expect(JSON.stringify(trace, null, 1)).toMatchFileSnapshot("./__traces__/test-character.json");
  });
});
