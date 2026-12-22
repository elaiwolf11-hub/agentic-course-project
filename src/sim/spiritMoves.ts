/**
 * Spirit Warrior's combo of four strikes (left click, spec 015a) and his knock-away (right click, spec 007a), as plain
 * logic with no physics. It decides what is thrown and when it lands; SpiritFighter finds the Enemies in reach and hits them.
 */
import { getMoveStats, STRIKES, type StrikeName } from "./spiritConfig";

export interface ComboState {
  /** The strike thrown last in the current combo (1 to 4); 0 means no combo is going. */
  readonly count: number;
  /** Seconds since that strike started. */
  readonly sinceStart: number;
  /** Clicks made too early: each throws the next strike as soon as it can start (spec 015a reading 1). */
  readonly waiting: number;
}

export interface SpiritMovesState {
  readonly combo: ComboState;
  /** Seconds left before the next knock-away; 0 means ready. */
  readonly knockCooldown: number;
}

export interface SpiritMovesInput {
  readonly left: boolean;
  readonly right: boolean;
  /** False while pinned: the combo ends, nothing is thrown and no click is remembered. */
  readonly canAct: boolean;
}

/** What hurts this step: a strike of the combo that lands (it has `blow`, its number), or a knock-away. */
export interface SpiritStrike {
  readonly kind: "blow" | "knock";
  readonly damage: number;
  /** Metres the Enemies hit are pushed away; null for a strike that stuns them instead. */
  readonly pushDistance: number | null;
  readonly blow: number | null;
  /** The stronger knock-away, after a landed strike. */
  readonly finisher: boolean;
}

/** The strike he is in, from its start until he is back in his guard. */
export interface ShownStrike {
  readonly name: StrikeName;
  /** 0 to 1. */
  readonly progress: number;
  readonly landed: boolean;
  /** He steps into it now. */
  readonly stepping: boolean;
}

/** Float slack when fixed steps add up to a wait. */
const TIME_EPSILON = 1e-9;
const NO_COMBO: ComboState = { count: 0, sinceStart: Infinity, waiting: 0 };

export function initialSpiritMoves(): SpiritMovesState {
  return { combo: NO_COMBO, knockCooldown: 0 };
}

/** The combo breaks off: the strike under way and the remembered clicks are gone. */
export function endCombo(state: SpiritMovesState): SpiritMovesState {
  return { ...state, combo: NO_COMBO };
}

const reached = (seconds: number, moment: number): boolean => seconds >= moment - TIME_EPSILON;

function statsOf(count: number) {
  return getMoveStats(STRIKES[count - 1]);
}

export function shownStrike({ combo: { count, sinceStart } }: SpiritMovesState): ShownStrike | null {
  if (count === 0) return null;
  const { lands, guard, stepFrom, stepTo } = statsOf(count);
  if (reached(sinceStart, guard)) return null;
  return {
    name: STRIKES[count - 1],
    progress: sinceStart / guard,
    landed: reached(sinceStart, lands),
    stepping: reached(sinceStart, stepFrom) && !reached(sinceStart, stepTo),
  };
}

/** Time passes; a combo left alone for the pause ends. */
function tickCombo(combo: ComboState, dt: number): ComboState {
  if (combo.count === 0) return combo;
  const sinceStart = combo.sinceStart + dt;
  const over = combo.waiting === 0 && reached(sinceStart, statsOf(combo.count).guard + getMoveStats("combo").pause);
  return over ? NO_COMBO : { ...combo, sinceStart };
}

/** The strike that lands on the step from `before` to `now`, if one does. */
function landing(before: ComboState, now: ComboState): SpiritStrike | null {
  if (now.count === 0) return null;
  const { lands, damage } = statsOf(now.count);
  if (reached(before.sinceStart, lands) || !reached(now.sinceStart, lands)) return null;
  const pushDistance = now.count === STRIKES.length ? getMoveStats("kick").distance : null;
  return { kind: "blow", damage, pushDistance, blow: now.count, finisher: false };
}

/** A left click, or a remembered one: the next strike starts if it can; a click that is too early is remembered, up to the kick. */
function useLeft(combo: ComboState, clicked: boolean): ComboState {
  const clicks = combo.waiting + (clicked ? 1 : 0);
  if (clicks === 0) return combo;
  const free = combo.count === 0 || reached(combo.sinceStart, statsOf(combo.count).next);
  if (!free) return { ...combo, waiting: Math.min(clicks, STRIKES.length - combo.count) };
  const count = combo.count === STRIKES.length ? 1 : combo.count + 1;
  return { count, sinceStart: 0, waiting: clicks - 1 };
}

/** Whether a strike of this combo has landed (one that hit nobody counts too). */
function hasLanded({ count, sinceStart }: ComboState): boolean {
  return count > 1 || (count === 1 && reached(sinceStart, statsOf(1).lands));
}

/** A right click: a knock-away if it is off cooldown. It ends the combo, and after a landed strike it is the stronger one. */
function useRight(state: SpiritMovesState): { state: SpiritMovesState; strike: SpiritStrike | null } {
  if (state.knockCooldown > TIME_EPSILON) return { state, strike: null };
  const finisher = hasLanded(state.combo);
  const { damage, distance } = getMoveStats(finisher ? "finisher" : "knockAway");
  const strike: SpiritStrike = { kind: "knock", damage, pushDistance: distance, blow: null, finisher };
  return { state: { ...endCombo(state), knockCooldown: getMoveStats("knockAway").cooldown }, strike };
}

/** One fixed step: time passes and a strike may land, then the left click and the right click, in that order. */
export function stepSpiritMoves(
  state: SpiritMovesState,
  input: SpiritMovesInput,
  dt: number,
): { state: SpiritMovesState; strikes: readonly SpiritStrike[] } {
  const ticked: SpiritMovesState = { combo: tickCombo(state.combo, dt), knockCooldown: Math.max(0, state.knockCooldown - dt) };
  if (!input.canAct) return { state: endCombo(ticked), strikes: [] };
  const lands = landing(state.combo, ticked.combo);
  const afterLeft: SpiritMovesState = { ...ticked, combo: useLeft(ticked.combo, input.left) };
  const right = input.right ? useRight(afterLeft) : { state: afterLeft, strike: null };
  return { state: right.state, strikes: [lands, right.strike].filter((s): s is SpiritStrike => s !== null) };
}
