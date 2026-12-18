import { describe, expect, it } from "vitest";
import { NO_ACTION, type CombatInput } from "../src/sim/combat";
import { BruteFight } from "../src/sim/bruteFight";
import { NinjaFight } from "../src/sim/ninjaFight";
import { Simulation } from "../src/sim/simulation";
import { initialFighterState, type FighterState } from "../src/sim/fighterState";
import { NO_INPUT, type SimInput } from "../src/sim/input";
import { gameStep, seeded, startFight, type Fight } from "./fightSetup";

/**
 * Spec 012: each Character's fight values live in one plain, read-only FighterState record (behaviour 2), and two
 * fighters never share state (behaviour 3). The fight replay (fight-trace.test.ts) checks that nothing changes in the game.
 */

const AHEAD = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: 0, z: -1 } };
const UP_AHEAD = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: Math.SQRT1_2, z: -Math.SQRT1_2 } };
const FORWARD: SimInput = { ...NO_INPUT, forward: true };

interface Part {
  readonly steps: number;
  readonly action?: Partial<CombatInput>;
  readonly once?: Partial<CombatInput>;
  readonly move?: SimInput;
}

/** Every Spirit Warrior move, then standing still until the Brute ends the Run (Run over) and he comes back. */
const SPIRIT_MOVES: readonly Part[] = [
  { steps: 30 },
  ...Array.from({ length: 5 }, (): Part => ({ steps: 18, once: { punch: true } })),
  { steps: 70, once: { slash: true } },
  ...Array.from({ length: 4 }, (): Part => ({ steps: 25, once: { kiBlast: true } })),
  { steps: 60, once: { ctrlLeft: true } },
  { steps: 90, action: { charge: true } },
  { steps: 1, action: { feetBeamPressed: true, feetBeamHeld: true, aim: UP_AHEAD } },
  { steps: 100, action: { feetBeamHeld: true } },
  { steps: 40, move: FORWARD },
  { steps: 1, action: { feetBeamPressed: true, feetBeamHeld: true }, move: FORWARD },
  { steps: 60, action: { feetBeamHeld: true }, move: FORWARD },
  { steps: 1800 },
];

/** The Test Character's punches and slashes, then standing still through a Run over. */
const TEST_MOVES: readonly Part[] = [
  { steps: 30 },
  ...Array.from({ length: 3 }, (): Part => ({ steps: 30, once: { punch: true } })),
  ...Array.from({ length: 3 }, (): Part => ({ steps: 50, once: { slash: true } })),
  { steps: 1800 },
];

async function fight(moves: "punch-slash" | "combo-knock"): Promise<Fight> {
  return startFight({ random: seeded(7), brute: { x: 0, z: -2 }, ninja: { x: 4, z: -6 }, moves });
}

/** The script, one game step at a time: the actions and the move keys of each step. */
function* steps(script: readonly Part[]): Generator<[CombatInput, SimInput]> {
  for (const part of script) {
    for (let i = 0; i < part.steps; i++) yield [{ ...NO_ACTION, aim: AHEAD, ...part.action, ...(i === 0 ? part.once : {}) }, part.move ?? NO_INPUT];
  }
}

/** Plays the script; calls `each` with the record after every step. */
function play(f: Fight, script: readonly Part[], each: (state: FighterState) => void = () => {}): void {
  for (const [actions, move] of steps(script)) {
    gameStep(f, actions, move);
    each(f.combat.fighter);
  }
}

const PLAIN_PROTOTYPES: readonly unknown[] = [Object.prototype, Array.prototype, Map.prototype, Set.prototype];

/** Spec 012 reading 2: plain data is numbers, booleans, strings, arrays, plain objects, Map and Set; nothing else. */
function notPlain(value: unknown, path = "state"): string | null {
  if (value === null || ["number", "boolean", "string", "undefined"].includes(typeof value)) return null;
  if (typeof value !== "object") return `${path} is a ${typeof value}`;
  if (!PLAIN_PROTOTYPES.includes(Object.getPrototypeOf(value))) return `${path} is a class instance`;
  const children: [string, unknown][] =
    value instanceof Map ? [...value].map(([k, v]) => [`${path}.get(${String(k)})`, v])
    : value instanceof Set ? [...value].map((v, i) => [`${path}[set ${i}]`, v])
    : Object.entries(value).map(([k, v]) => [`${path}.${k}`, v]);
  for (const [childPath, child] of children) {
    const found = notPlain(child, childPath);
    if (found) return found;
  }
  return null;
}

describe("spec 012 criterion 3: the record is plain data", () => {
  it("a new fighter's record is plain, and a structured clone of it is the same", () => {
    const state = initialFighterState();
    expect(notPlain(state)).toBeNull();
    expect(structuredClone(state)).toEqual(state);
  });

  for (const [who, moves, script] of [["Spirit Warrior", "combo-knock", SPIRIT_MOVES], ["the Test Character", "punch-slash", TEST_MOVES]] as const) {
    it(`${who}'s record stays plain through every move and a Run over`, async () => {
      const f = await fight(moves);
      const problems = new Set<string>();
      let runOvers = 0;
      let wasOver = false;
      play(f, script, (state) => {
        const found = notPlain(state);
        if (found) problems.add(found);
        if (state.runOverLeft > 0 && !wasOver) runOvers++;
        wasOver = state.runOverLeft > 0;
      });
      expect([...problems]).toEqual([]);
      expect(runOvers).toBeGreaterThan(0);
      expect(structuredClone(f.combat.fighter)).toEqual(f.combat.fighter);
    });
  }
});

describe("spec 012 behaviour 2: the fight reads the Character's values from the record", () => {
  it("health, hits taken, ki, ki blasts, slashes and Run over all come from the record", async () => {
    for (const [moves, script] of [["combo-knock", SPIRIT_MOVES], ["punch-slash", TEST_MOVES]] as const) {
      const f = await fight(moves);
      play(f, script, (state) => {
        const { combat } = f;
        expect(combat.health).toEqual(state.health);
        expect(combat.hitsTaken).toBe(state.hitsTaken);
        expect(combat.slashes).toEqual(state.slashes);
        expect(combat.kiBlasts).toEqual(state.kiBlasts);
        expect(combat.runOver).toBe(state.runOverLeft > 0);
        if (moves === "combo-knock") expect(combat.ki).toEqual(state.ki);
      });
    }
  });
});

describe("spec 012 behaviour 3: no record is changed once made, and two fighters never share state", () => {
  it("every record the fight gives back stays as it was when it was made", async () => {
    const f = await fight("combo-knock");
    const kept: { state: FighterState; copy: FighterState }[] = [];
    let step = 0;
    play(f, SPIRIT_MOVES, (state) => {
      if (step++ % 20 === 0) kept.push({ state, copy: structuredClone(state) });
    });
    expect(kept.length).toBeGreaterThan(100);
    for (const { state, copy } of kept) expect(state).toEqual(copy);
  });

  it("criterion 4: a fight steps one fighter, and the other fighter's record stays exactly as it was", async () => {
    const one = await fight("combo-knock");
    const other = await fight("combo-knock");
    play(other, SPIRIT_MOVES.slice(0, 8)); // the other fighter is mid-combo, with ki blasts in flight
    const before = other.combat.fighter;
    const copy = structuredClone(before);
    const oneBefore = one.combat.fighter;
    play(one, SPIRIT_MOVES);
    expect(other.combat.fighter).toBe(before);
    expect(before).toEqual(copy);
    // Spec 013 behaviour 2: the stepped fighter is compared with its own record from before its steps.
    expect(one.combat.fighter).not.toEqual(oneBefore);
  });

  it("criterion 4: two fights stepped in turn give each fighter exactly the records it gets fighting alone", async () => {
    const alone: FighterState[] = [];
    play(await fight("combo-knock"), SPIRIT_MOVES, (state) => alone.push(state));
    const [a, b] = [await fight("combo-knock"), await fight("combo-knock")];
    const [recordsA, recordsB]: FighterState[][] = [[], []];
    for (const [actions, move] of steps(SPIRIT_MOVES)) {
      gameStep(a, actions, move);
      recordsA.push(a.combat.fighter);
      gameStep(b, actions, move);
      recordsB.push(b.combat.fighter);
    }
    expect(recordsA).toEqual(alone);
    expect(recordsB).toEqual(alone);
  });
});

describe("spec 012 criterion 2: the move code keeps no changing values of its own", () => {
  /** Out of scope (spec 012 table): the Enemies keep their own state, and the Simulation holds the bodies. */
  const OUT_OF_SCOPE: readonly unknown[] = [Simulation, BruteFight, NinjaFight];

  /** Combat and every move object it holds (today SpiritFighter, FeetBeamMove, BodyHits), however deep. */
  function moveObjects(root: object): object[] {
    const found: object[] = [];
    const visit = (o: object): void => {
      if (found.includes(o)) return;
      found.push(o);
      for (const v of Object.values(o)) {
        if (v === null || typeof v !== "object" || PLAIN_PROTOTYPES.includes(Object.getPrototypeOf(v))) continue;
        if (!OUT_OF_SCOPE.includes(v.constructor)) visit(v);
      }
    };
    visit(root);
    return found;
  }

  for (const [who, moves, script] of [["Spirit Warrior", "combo-knock", SPIRIT_MOVES], ["the Test Character", "punch-slash", TEST_MOVES]] as const) {
    it(`${who}'s fight: only Combat's record and its spawner change`, async () => {
      const f = await fight(moves);
      const objects = moveObjects(f.combat);
      expect(objects.length).toBeGreaterThan(1);
      const fieldsBefore = objects.map((o) => new Map(Object.entries(o)));
      play(f, script);
      const changed = objects.flatMap((o, i) =>
        Object.entries(o).filter(([k, v]) => fieldsBefore[i].get(k) !== v).map(([k]) => `${o.constructor.name}.${k}`),
      );
      const recordField = Object.entries(f.combat).find(([, v]) => v === f.combat.fighter)?.[0];
      expect(recordField).toBeDefined();
      expect(changed.sort()).toEqual([`Combat.${recordField}`, "Combat.spawner"].sort());
    });
  }
});

/** Spec 012 criterion 3, read-only: tsc refuses each change below (an unused @ts-expect-error fails the type check). */
export function refusedChanges(state: FighterState): void {
  // @ts-expect-error the record's own values are read-only
  state.runOverLeft = 0;
  // @ts-expect-error nested values are read-only
  state.health.hp = 0;
  // @ts-expect-error shots in flight cannot be added in place
  state.kiBlasts.push(state.kiBlasts[0]);
  // @ts-expect-error the beam's timers cannot be set in place
  state.beam.timers.set(1, 0);
  // @ts-expect-error the body hits cannot be added in place
  state.bodyHits.hitThisPress.add(1);
  // @ts-expect-error the beam's flag is read-only
  state.beam.on = true;
}
