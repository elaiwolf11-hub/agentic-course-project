/**
 * Spec 012 behaviour 2: every value the fight changes for one Character, in one plain, read-only record. The move code
 * (Combat, SpiritFighter, FeetBeamMove and the body hits) reads a fighter's record and gives back a new one; it keeps no
 * changing values of its own. A second player needs only a second record (behaviour 3). Reading 2: plain data only, no
 * physics; reading 3: read-only through the type system, not frozen at run time.
 *
 * Spec 013 behaviour 3: each value is written once, in the table of the code that owns it, with its start value and
 * what Run over does to it (fighterValues.ts). The record, its start and its state after Run over are built from them.
 */
import { NO_MOVE_CLOCK } from "./characterMove";
import { CHARACTER_MAX_HP } from "./combatConfig";
import type { CombatEvents } from "./combatTypes";
import { BEAM_VALUES } from "./feetBeamMove";
import { keptOverRunOver, startsAfresh, startValues, valuesAfterRunOver, type FighterValues, type ValuesOf } from "./fighterValues";
import { initialHealth } from "./health";
import { PUNCH_SLASH_VALUES } from "./punchSlashMoves";
import { KI_SHOT_VALUES, SPIRIT_VALUES } from "./spiritFighter";

/**
 * Spec 013: the values Combat itself keeps for a fighter. Run over gives full health and a full recent-damage strip
 * (the lighter strip behind the health bar, in HP). Kept: the hits taken (spec 008d criterion 19), the move clock and
 * flying (spec 008a behaviour 2), and the "Run over" message's seconds left (spec 012 U2 A: each player's own).
 */
export const FIGHTER_OWN_VALUES = {
  health: startsAfresh(initialHealth),
  trail: startsAfresh(() => CHARACTER_MAX_HP),
  hitsTaken: keptOverRunOver(() => 0),
  moveClock: keptOverRunOver(() => NO_MOVE_CLOCK),
  flying: keptOverRunOver(() => false),
  runOverLeft: keptOverRunOver(() => 0),
} satisfies FighterValues;

/** Every value of a fighter's record, from the tables of the code that owns each one. */
export const FIGHTER_VALUES = {
  ...FIGHTER_OWN_VALUES,
  ...PUNCH_SLASH_VALUES,
  ...SPIRIT_VALUES,
  ...KI_SHOT_VALUES,
  ...BEAM_VALUES,
} satisfies FighterValues;

export type FighterState = ValuesOf<typeof FIGHTER_VALUES>;

/** What a move gives back: its new state and what happened. */
export interface MoveResult<T> {
  readonly state: T;
  readonly events: Partial<CombatEvents>;
}

export function initialFighterState(): FighterState {
  return startValues(FIGHTER_VALUES);
}

/** After Run over (spec 012 reading 1): each value as its table says, started afresh or kept. */
export function afterRunOver(state: FighterState): FighterState {
  return valuesAfterRunOver(FIGHTER_VALUES, state);
}
