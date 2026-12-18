/**
 * Spec 012 behaviour 2: every value the fight changes for one Character, in one plain, read-only record. The move code
 * (Combat, SpiritFighter, FeetBeamMove and the body hits) reads a fighter's record and gives back a new one; it keeps no
 * changing values of its own. A second player needs only a second record (behaviour 3). Reading 2: plain data only, no
 * physics; reading 3: read-only through the type system, not frozen at run time.
 */
import { readyCooldowns, type Cooldowns, type SlashState, type Vec3 } from "./attacks";
import { NO_MOVE_CLOCK, type MoveClock } from "./characterMove";
import { CHARACTER_MAX_HP } from "./combatConfig";
import type { CombatEvents } from "./combatTypes";
import { initialHealth, type HealthState } from "./health";
import type { KiBlastState } from "./kiShots";
import { initialKi, type KiState } from "./spiritKi";
import { initialSpiritMoves, type SpiritMovesState } from "./spiritMoves";

/** Spec 007c v3 and 007d v2: the feet beam. */
export interface FeetBeamState {
  /** The feet beam fires. */
  readonly on: boolean;
  /** Seconds until each touched Enemy's next hit. */
  readonly timers: ReadonlyMap<number, number>;
  /** Spec 007d v2: seconds this press of the feet beam has been held, for its speed. */
  readonly held: number;
  /** v8 (N2 C): an Enemy landed a hit while the beam fired, which ended it this step. */
  readonly broken: boolean;
  /** The Simulation's throw count at the last look. */
  readonly throwsSeen: number;
}

/** Spec 007c v6 and 007d: whom this press has body-hit, and who is to be stunned once it lands from the throw. */
export interface BodyHitsState {
  readonly hitThisPress: ReadonlySet<number>;
  readonly stunOnLanding: ReadonlySet<number>;
  /** Ruling D13: each body-hit-stunned Enemy's position at the last look, to see whether it still moves. */
  readonly settling: ReadonlyMap<number, Vec3>;
}

export interface FighterState {
  readonly health: HealthState;
  /** The lighter "recent damage" strip behind the health bar, in HP. */
  readonly trail: number;
  /** Spec 008d criterion 19: how many hits the Character took so far, also those that do not move it. */
  readonly hitsTaken: number;
  /** The Test Character's punch and slash cooldowns. */
  readonly cooldowns: Cooldowns;
  /** The Test Character's slashes in flight (spec 012 reading 4: shots belong to the fighter who threw them). */
  readonly slashes: readonly SlashState[];
  /** Spec 008a behaviour 2: the timed moves Spirit Warrior shows, and whether the feet beam flies him this step. */
  readonly moveClock: MoveClock;
  readonly flying: boolean;
  /** Seconds the "Run over" message still shows (spec 012 U2 A: each player's own); 0 when it does not. */
  readonly runOverLeft: number;
  /** Spec 007a: Spirit Warrior's combo and knock-away cooldown (unused by the Test Character). */
  readonly combo: SpiritMovesState;
  /** Spec 007a-2 reading 6: the Enemies (target ids) still flying from blow 5's short push. */
  readonly lastBlowPushed: readonly number[];
  /** Spec 007b: Spirit Warrior's ki, the ki blasts in flight and the next ki blast's id. */
  readonly ki: KiState;
  readonly kiBlasts: readonly KiBlastState[];
  readonly nextKiBlastId: number;
  readonly beam: FeetBeamState;
  readonly bodyHits: BodyHitsState;
}

/** What a move gives back: its new state and what happened. */
export interface MoveResult<T> {
  readonly state: T;
  readonly events: Partial<CombatEvents>;
}

/** The first ki blast's id. */
const FIRST_KI_BLAST_ID = 1;

export function initialBodyHits(): BodyHitsState {
  return { hitThisPress: new Set(), stunOnLanding: new Set(), settling: new Map() };
}

export function initialFighterState(): FighterState {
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
    nextKiBlastId: FIRST_KI_BLAST_ID,
    beam: { on: false, timers: new Map(), held: 0, broken: false, throwsSeen: 0 },
    bodyHits: initialBodyHits(),
  };
}

/**
 * After Run over, as before 011 and 012 (spec 012 reading 1): full health, the recent-damage strip, the cooldowns and
 * the slashes start afresh; so do the combo, the ki and the blasts in flight; the feet beam stops and its hits are
 * forgotten. Kept: the hits taken, blow 5's pushed list, the ki blast ids, the beam's held time, break and throws seen,
 * and the move clock.
 */
export function afterRunOver(state: FighterState): FighterState {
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
    bodyHits: initialBodyHits(),
  };
}
