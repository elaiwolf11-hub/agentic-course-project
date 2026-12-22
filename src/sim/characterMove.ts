/**
 * Spec 008a behaviour 2: the game says which move Spirit Warrior is playing and how far along it is, so the figure
 * shows what the game reports instead of keeping its own timers. Counted in game steps (reading 1).
 * Spec 015a: a strike of his combo shows by its name, from its start until he is back in his guard.
 */
import { getMoveStats, STRIKES, type StrikeName } from "./spiritConfig";
import type { ShownStrike } from "./spiritMoves";

/** How long the punch and push poses show, in seconds (Tuning, as in 007d). */
export const MOVE_SHOW_SECONDS = 0.15;
/** Spec 015a: the first strikes of the combo, the swing and the liver punch, are thrown with the left arm. */
const LEFT_ARM_STRIKES = 2;
/** Time left below this counts as over, so float error never shows a pose one step too long. */
const DONE_EPSILON = 1e-9;

export type CharacterMoveName = "none" | "punch-left" | "punch-right" | "push" | "superman" | "pinned" | StrikeName;

/** `progress` is 0 to 1 for a timed move (a strike, the punch and the push), null for the others (reading 7). */
export interface CharacterMove {
  readonly name: CharacterMoveName;
  readonly progress: number | null;
}

/** The step events that start a move (a subset of CombatEvents). */
export interface MoveEvents {
  readonly punched?: boolean;
  readonly blow?: number;
  readonly knockAway?: boolean;
  readonly kiBlastFired?: boolean;
  readonly wave?: unknown;
}

/** Seconds left on the punch and the push, and whether his last punch or strike was with the left arm (reading 8). */
export interface MoveClock {
  readonly punchLeft: number;
  readonly pushLeft: number;
  readonly leftArm: boolean;
}

export const NO_MOVE_CLOCK: MoveClock = { punchLeft: 0, pushLeft: 0, leftArm: false };

function countDown(left: number, dt: number): number {
  const next = left - dt;
  return next > DONE_EPSILON ? next : 0;
}

/** One game step: the running moves count down, then this step's events start new ones. */
export function nextMoveClock(clock: MoveClock, events: MoveEvents, dt: number): MoveClock {
  let punchLeft = countDown(clock.punchLeft, dt);
  let pushLeft = countDown(clock.pushLeft, dt);
  let leftArm = clock.leftArm;
  if (events.blow !== undefined) leftArm = events.blow <= LEFT_ARM_STRIKES; // the strike itself shows by its name
  else if (events.punched) {
    punchLeft = MOVE_SHOW_SECONDS;
    leftArm = false;
  }
  if (events.kiBlastFired) punchLeft = MOVE_SHOW_SECONDS; // 007b: the ki blast leaves one hand, the last punch's
  if (events.knockAway || events.wave) pushLeft = MOVE_SHOW_SECONDS; // 007b: the wave leaves both hands
  return { punchLeft, pushLeft, leftArm };
}

function progressOf(left: number): number {
  return Math.min(1, Math.max(0, 1 - left / MOVE_SHOW_SECONDS));
}

/** The move to show now; overlaps go in this order: pinned, superman, a strike (spec 015a), push, punch (reading 9). */
export function characterMove(
  clock: MoveClock,
  body: { readonly pinned: boolean; readonly flying: boolean },
  strike: ShownStrike | null = null,
): CharacterMove {
  if (body.pinned) return { name: "pinned", progress: null };
  if (body.flying) return { name: "superman", progress: null };
  if (strike) return { name: strike.name, progress: strike.progress };
  if (clock.pushLeft > 0) return { name: "push", progress: progressOf(clock.pushLeft) };
  if (clock.punchLeft > 0) return { name: clock.leftArm ? "punch-left" : "punch-right", progress: progressOf(clock.punchLeft) };
  return { name: "none", progress: null };
}

/** The strike a move is, or null when it is another move. */
export function strikeOf({ name, progress }: CharacterMove): { readonly name: StrikeName; readonly progress: number } | null {
  const strike = STRIKES.find((other) => other === name);
  return strike ? { name: strike, progress: progress ?? 0 } : null;
}

/** Seconds since the strike landed; below 0 before that. */
export function sinceLanding({ name, progress }: { readonly name: StrikeName; readonly progress: number }): number {
  const { lands, guard } = getMoveStats(name);
  return progress * guard - lands;
}

const LANDING_POSES = { swing: "punch-left", liver: "punch-left", elbow: "punch-right", kick: "push" } as const;

/** Spec 015a reading 15: a figure with no strikes of its own shows a punch or the push for a moment, as the strike lands. */
export function landingPose(strike: { readonly name: StrikeName; readonly progress: number }): "punch-left" | "punch-right" | "push" | null {
  const since = sinceLanding(strike);
  return since >= -DONE_EPSILON && since < MOVE_SHOW_SECONDS ? LANDING_POSES[strike.name] : null;
}

/** The F3 `move:` line, shown only with `?debug=1` (reading 3). */
export function moveDebugLine(move: CharacterMove): string {
  return move.progress === null ? `move: ${move.name}` : `move: ${move.name} ${Math.round(move.progress * 100)}%`;
}
