/**
 * Spec 007a-2: hit stun as plain logic, shared by the Brute and the Ninja. A stun is the seconds left of it: while
 * any is left the Enemy does not move on its own and starts no attack. A new blow restarts it (reading 2).
 */

/** Float slack when fixed steps count a stun down. */
const STUN_EPSILON = 1e-9;

/** A blow lands: the stun starts again at its full length `seconds`, whatever was left (stuns do not add up). */
export function restartStun(_left: number, seconds: number): number {
  return Math.max(0, seconds);
}

/** Time passes: `dt` seconds less, never below 0. */
export function tickStun(left: number, dt: number): number {
  return Math.max(0, left - dt);
}

export function isStunned(left: number): boolean {
  return left > STUN_EPSILON;
}
