/**
 * Spec 007a criteria 3 and 4, readings 5 and 7: the push an Enemy takes from the kick of Spirit Warrior. Plain
 * logic shared by the Brute's and the Ninja's bodies: the push runs along the ground at a constant speed for
 * KNOCK_TIME seconds with a small upward start; each body moves itself through its own character controller and
 * its own gravity, so walls, boxes, Pillars and platforms stop it.
 */
import type { Vec2 } from "../movement";

/** Seconds the push lasts (its horizontal part). */
export const KNOCK_TIME = 0.4;
/** Upward speed at the start of the push (m/s), so the Enemy leaves the ground in a small arc. */
export const KNOCK_LIFT = 5;
/** Safety cap (seconds): a push never keeps an Enemy knocked longer than this, even if it never stands again. */
export const KNOCK_MAX_TIME = 3;

const DIRECTION_EPSILON = 1e-9;
/** Float slack for the fixed-step timer. */
const TIMER_EPSILON = 1e-9;

export interface KnockState {
  /** Horizontal push velocity (m/s, flat). */
  readonly velocity: Vec2;
  /** Seconds since the push started. */
  readonly elapsed: number;
}

/** Horizontal speed (m/s) that covers `distance` metres in KNOCK_TIME. */
export function knockSpeed(distance: number): number {
  return Math.max(0, distance) / KNOCK_TIME;
}

/** A new push along `direction` (flat; normalised here, zero means straight up only) for `distance` metres. */
export function startKnock(direction: Vec2, distance: number): KnockState {
  const length = Math.hypot(direction.x, direction.z);
  const speed = length > DIRECTION_EPSILON ? knockSpeed(distance) / length : 0;
  return { velocity: { x: direction.x * speed, z: direction.z * speed }, elapsed: 0 };
}

/** The flat move this step: the push speed until KNOCK_TIME has passed, then nothing. */
export function knockMove(knock: KnockState, dt: number): Vec2 {
  if (knock.elapsed >= KNOCK_TIME - TIMER_EPSILON) return { x: 0, z: 0 };
  return { x: knock.velocity.x * dt, z: knock.velocity.z * dt };
}

/**
 * The push after a step of `dt`, or null once it is over: KNOCK_TIME has passed and the body stands on something
 * again (`standing`), or the safety cap ran out.
 */
export function advanceKnock(knock: KnockState, dt: number, standing: boolean): KnockState | null {
  const elapsed = knock.elapsed + dt;
  const pushDone = elapsed >= KNOCK_TIME - TIMER_EPSILON;
  if ((pushDone && standing) || elapsed >= KNOCK_MAX_TIME - TIMER_EPSILON) return null;
  return { ...knock, elapsed };
}
