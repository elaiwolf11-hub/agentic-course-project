import { describe, expect, it } from "vitest";
import { readyCooldowns } from "../src/sim/attacks";
import { NO_MOVE_CLOCK } from "../src/sim/characterMove";
import { CHARACTER_MAX_HP } from "../src/sim/combatConfig";
import { BEAM_VALUES } from "../src/sim/feetBeamMove";
import { afterRunOver, FIGHTER_OWN_VALUES, FIGHTER_VALUES, initialFighterState, type FighterState } from "../src/sim/fighterState";
import { partOf, type FighterValue, type ValuesOf } from "../src/sim/fighterValues";
import { initialHealth } from "../src/sim/health";
import { PUNCH_SLASH_VALUES } from "../src/sim/punchSlashMoves";
import { KI_SHOT_VALUES, SPIRIT_VALUES } from "../src/sim/spiritFighter";
import { initialKi } from "../src/sim/spiritKi";
import { initialSpiritMoves } from "../src/sim/spiritMoves";

/**
 * Spec 013 behaviour 3 (U1 A): each fighter value is written in one place, with its start value and its Run-over rule,
 * and FighterState, initialFighterState() and afterRunOver() are built from those tables.
 */

/** Each table of fighter values, named by the code that owns it. */
const TABLES = { FIGHTER_OWN_VALUES, PUNCH_SLASH_VALUES, SPIRIT_VALUES, KI_SHOT_VALUES, BEAM_VALUES } as const;

/**
 * The values the record had on main ebf7c9c. The copies of main's functions below hold exactly these, so a value added
 * later to a table needs no edit here (behaviour 3: one edit).
 */
type MainRecord = Pick<
  FighterState,
  | "health" | "trail" | "hitsTaken" | "cooldowns" | "slashes" | "moveClock" | "flying" | "runOverLeft"
  | "combo" | "lastBlowPushed" | "ki" | "kiBlasts" | "nextKiBlastId" | "beam" | "bodyHits"
>;

/** main ebf7c9c's values of a record. */
function mainPart(record: FighterState): MainRecord {
  return Object.fromEntries(Object.keys(mainStart()).map((key) => [key, record[key as keyof MainRecord]])) as MainRecord;
}

/** A whole record: the start record with main's values of `values` over it. */
function whole(values: MainRecord): FighterState {
  return { ...initialFighterState(), ...values };
}

/** main ebf7c9c's initialFighterState(), copied by hand: criterion 3 compares with it. */
function mainStart(): MainRecord {
  return {
    health: initialHealth(),
    trail: CHARACTER_MAX_HP,
    hitsTaken: 0,
    cooldowns: readyCooldowns(),
    slashes: [],
    moveClock: NO_MOVE_CLOCK,
    flying: false,
    runOverLeft: 0,
    combo: initialSpiritMoves(),
    lastBlowPushed: [],
    ki: initialKi(),
    kiBlasts: [],
    nextKiBlastId: 1,
    beam: { on: false, timers: new Map(), held: 0, broken: false, throwsSeen: 0 },
    bodyHits: { hitThisPress: new Set(), stunOnLanding: new Set(), settling: new Map() },
  };
}

/** main ebf7c9c's afterRunOver(), copied by hand: criterion 3 compares with it. */
function mainAfterRunOver(state: MainRecord): MainRecord {
  return {
    ...state,
    health: initialHealth(),
    trail: CHARACTER_MAX_HP,
    cooldowns: readyCooldowns(),
    slashes: [],
    combo: initialSpiritMoves(),
    ki: initialKi(),
    kiBlasts: [],
    beam: { ...state.beam, on: false, timers: new Map() },
    bodyHits: { hitThisPress: new Set(), stunOnLanding: new Set(), settling: new Map() },
  };
}

const SHOT = { position: { x: 1, y: 2, z: 3 }, direction: { x: 0, y: 0, z: -1 }, traveled: 4 };

/** A record in which every value differs from its start value, as in the middle of a fight. */
function midFight(): MainRecord {
  const start = mainStart();
  return {
    health: { ...start.health, hp: 37, sinceCombat: 0.5 },
    trail: 52,
    hitsTaken: 9,
    cooldowns: { punch: 0.25, slash: 0.5 },
    slashes: [SHOT],
    moveClock: { punchLeft: 0.3, pushLeft: 0.2, leftArm: true },
    flying: true,
    runOverLeft: 1.5,
    combo: { ...start.combo, knockCooldown: 0.75 },
    lastBlowPushed: [4, 5],
    ki: { ki: 12, charging: true, blastCooldown: 0.2, waveCooldown: 0.4 },
    kiBlasts: [{ ...SHOT, id: 6 }],
    nextKiBlastId: 7,
    beam: { on: true, timers: new Map([[2, 0.1]]), held: 1.25, broken: true, throwsSeen: 3 },
    bodyHits: { hitThisPress: new Set([2]), stunOnLanding: new Set([3]), settling: new Map([[3, { x: 1, y: 0, z: 1 }]]) },
  };
}

/** Spec 013 criterion 5: the type system refuses a value with no Run-over rule. Never called; `tsc` checks it. */
function refusedValues(): void {
  // @ts-expect-error a fighter value needs its Run-over rule
  const noRule: FighterValue<number> = { start: () => 0 };
  void noRule;
}

/** True only when the two types are the same. */
type Same<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
/** Spec 013 criterion 4: FighterState is built from the tables. `tsc` refuses this line otherwise. */
const BUILT_FROM_TABLES: Same<FighterState, ValuesOf<typeof FIGHTER_VALUES>> = true;

describe("spec 013 behaviour 3: each fighter value is written in one place", () => {
  it("every value is in exactly one table, and the tables together hold every value of the record", () => {
    const keys = Object.values(TABLES).flatMap((table) => Object.keys(table));
    expect(new Set(keys).size).toBe(keys.length);
    expect([...keys].sort()).toEqual(Object.keys(initialFighterState()).sort());
    expect(Object.keys(FIGHTER_VALUES).sort()).toEqual([...keys].sort());
  });

  it("criterion 3: the start record is the same as on main ebf7c9c", () => {
    expect(mainPart(initialFighterState())).toEqual(mainStart());
  });

  it("criterion 3: after Run over, the same values start afresh and the same values are kept as on main ebf7c9c", () => {
    const now = midFight();
    const start = mainStart();
    for (const key of Object.keys(now) as (keyof MainRecord)[]) expect(now[key], key).not.toEqual(start[key]);
    expect(mainPart(afterRunOver(whole(now)))).toEqual(mainAfterRunOver(now));
  });

  it("criterion 3: Run over leaves the record it was given as it was", () => {
    const now = whole(midFight());
    const copy = structuredClone(now);
    afterRunOver(now);
    expect(now).toEqual(copy);
  });

  it("a move's part starts from the fighter's own values of its table, so a value it does not change comes back as it was", () => {
    const fighter = whole(midFight());
    const part = partOf(SPIRIT_VALUES, fighter);
    expect(Object.keys(part).sort()).toEqual(Object.keys(SPIRIT_VALUES).sort());
    for (const key of Object.keys(SPIRIT_VALUES) as (keyof typeof SPIRIT_VALUES)[]) expect(part[key], key).toBe(fighter[key]);
  });

  it("criteria 4 and 5: the type checks above are in place", () => {
    expect(typeof refusedValues).toBe("function");
    expect(BUILT_FROM_TABLES).toBe(true);
  });
});
