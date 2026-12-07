/**
 * Spec 007a behaviours 1 and 2: Spirit Warrior's combo (left click) and knock-away (right click), as plain
 * logic with no physics. It decides what is thrown and when; Combat finds the Enemies in reach and hits them.
 */
import {
  COMBO_BLOW_DAMAGE,
  COMBO_BLOW_TIME,
  COMBO_BLOWS,
  COMBO_END_WAIT,
  COMBO_LAST_BLOW_DAMAGE,
  COMBO_RESET_TIME,
  FINISHER_DAMAGE,
  FINISHER_DISTANCE,
  KNOCK_AWAY_COOLDOWN,
  KNOCK_AWAY_DAMAGE,
  KNOCK_AWAY_DISTANCE,
} from "./spiritConfig";

export interface ComboState {
  /** The last blow thrown in the current chain (1 to COMBO_BLOWS); 0 means no chain is going. */
  readonly count: number;
  /** Seconds since the last blow. */
  readonly sinceBlow: number;
  /** A click made while the next blow was not ready yet: it is thrown as soon as it is (reading 2). */
  readonly buffered: boolean;
}

export interface SpiritMovesState {
  readonly combo: ComboState;
  /** Seconds left before the next knock-away; 0 means ready. */
  readonly knockCooldown: number;
}

export interface SpiritMovesInput {
  readonly left: boolean;
  readonly right: boolean;
  /** False while pinned: nothing is thrown and no click is remembered. */
  readonly canAct: boolean;
}

/** One thing thrown this step. A blow has `blow` set; a knock-away has `pushDistance` and `finisher`. */
export interface SpiritStrike {
  readonly kind: "blow" | "knock";
  readonly damage: number;
  /** Metres the Enemies hit are pushed away; null for a blow. */
  readonly pushDistance: number | null;
  readonly blow: number | null;
  readonly finisher: boolean;
}

/** Float slack when fixed steps add up to a wait. */
const TIME_EPSILON = 1e-9;

export function initialSpiritMoves(): SpiritMovesState {
  return { combo: { count: 0, sinceBlow: Infinity, buffered: false }, knockCooldown: 0 };
}

function blowReady(combo: ComboState): boolean {
  const wait = combo.count === COMBO_BLOWS ? COMBO_END_WAIT : COMBO_BLOW_TIME;
  return combo.sinceBlow >= wait - TIME_EPSILON;
}

/** Time passes; a chain left alone for the reset pause ends. */
function tickCombo(combo: ComboState, dt: number): ComboState {
  const sinceBlow = combo.sinceBlow + dt;
  const reset = combo.count > 0 && !combo.buffered && sinceBlow >= COMBO_RESET_TIME - TIME_EPSILON;
  return { ...combo, sinceBlow, count: reset ? 0 : combo.count };
}

function blowStrike(blow: number): SpiritStrike {
  const damage = blow === COMBO_BLOWS ? COMBO_LAST_BLOW_DAMAGE : COMBO_BLOW_DAMAGE;
  return { kind: "blow", damage, pushDistance: null, blow, finisher: false };
}

/** A left click (or a remembered one): throw the next blow if it is ready, otherwise remember it. */
function useLeft(combo: ComboState, clicked: boolean): { combo: ComboState; strike: SpiritStrike | null } {
  if (!clicked && !combo.buffered) return { combo, strike: null };
  if (!blowReady(combo)) return { combo: { ...combo, buffered: true }, strike: null };
  const blow = combo.count === COMBO_BLOWS ? 1 : combo.count + 1;
  return { combo: { count: blow, sinceBlow: 0, buffered: false }, strike: blowStrike(blow) };
}

/** A right click: a knock-away if it is off cooldown; straight after blows it is the finisher and ends the chain. */
function useRight(state: SpiritMovesState): { state: SpiritMovesState; strike: SpiritStrike | null } {
  if (state.knockCooldown > TIME_EPSILON) return { state, strike: null };
  const finisher = state.combo.count > 0;
  const strike: SpiritStrike = finisher
    ? { kind: "knock", damage: FINISHER_DAMAGE, pushDistance: FINISHER_DISTANCE, blow: null, finisher: true }
    : { kind: "knock", damage: KNOCK_AWAY_DAMAGE, pushDistance: KNOCK_AWAY_DISTANCE, blow: null, finisher: false };
  const combo = { ...state.combo, count: 0, buffered: false };
  return { state: { combo, knockCooldown: KNOCK_AWAY_COOLDOWN }, strike };
}

/** One fixed step: time passes, then the left click (blow) and the right click (knock-away), in that order. */
export function stepSpiritMoves(
  state: SpiritMovesState,
  input: SpiritMovesInput,
  dt: number,
): { state: SpiritMovesState; strikes: readonly SpiritStrike[] } {
  const ticked: SpiritMovesState = { combo: tickCombo(state.combo, dt), knockCooldown: Math.max(0, state.knockCooldown - dt) };
  if (!input.canAct) return { state: { ...ticked, combo: { ...ticked.combo, buffered: false } }, strikes: [] };
  const left = useLeft(ticked.combo, input.left);
  const afterLeft: SpiritMovesState = { ...ticked, combo: left.combo };
  const right = input.right ? useRight(afterLeft) : { state: afterLeft, strike: null };
  const strikes = [left.strike, right.strike].filter((s): s is SpiritStrike => s !== null);
  return { state: right.state, strikes };
}
