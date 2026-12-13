/**
 * Spec 008a behaviour 2: the game says which move Spirit Warrior is playing and how far along it is, so the figure
 * shows what the game reports instead of keeping its own timers. Counted in game steps (reading 1).
 */

/** How long the punch and push poses show, in seconds (Tuning, as in 007d). */
export const MOVE_SHOW_SECONDS = 0.15;
/** Time left below this counts as over, so float error never shows a pose one step too long. */
const DONE_EPSILON = 1e-9;

export type CharacterMoveName = "none" | "punch-left" | "punch-right" | "push" | "superman" | "pinned";

/** `progress` is 0 to 1 for a timed move (the punch and the push), null for the others (reading 7). */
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

/** Seconds left on the punch and the push, and the arm of the last punch (reading 8). */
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
  if (events.punched) {
    punchLeft = MOVE_SHOW_SECONDS;
    leftArm = events.blow !== undefined && events.blow % 2 === 0; // 007a: even blows use the left arm
  }
  if (events.kiBlastFired) punchLeft = MOVE_SHOW_SECONDS; // 007b: the ki blast leaves one hand, the last punch's
  if (events.knockAway || events.wave) pushLeft = MOVE_SHOW_SECONDS; // 007b: the wave leaves both hands
  return { punchLeft, pushLeft, leftArm };
}

function progressOf(left: number): number {
  return Math.min(1, Math.max(0, 1 - left / MOVE_SHOW_SECONDS));
}

/** The move to show now; overlaps keep 007d's order: pinned, superman, push, punch (reading 9). */
export function characterMove(clock: MoveClock, body: { readonly pinned: boolean; readonly flying: boolean }): CharacterMove {
  if (body.pinned) return { name: "pinned", progress: null };
  if (body.flying) return { name: "superman", progress: null };
  if (clock.pushLeft > 0) return { name: "push", progress: progressOf(clock.pushLeft) };
  if (clock.punchLeft > 0) return { name: clock.leftArm ? "punch-left" : "punch-right", progress: progressOf(clock.punchLeft) };
  return { name: "none", progress: null };
}

/** The F3 `move:` line, shown only with `?debug=1` (reading 3). */
export function moveDebugLine(move: CharacterMove): string {
  return move.progress === null ? `move: ${move.name}` : `move: ${move.name} ${Math.round(move.progress * 100)}%`;
}
