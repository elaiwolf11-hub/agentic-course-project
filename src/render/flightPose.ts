/**
 * Spec 007d behaviour 3 and reading 6: the flying pose. While the feet beam fires, Spirit Warrior's figure lies along
 * its flight, head toward the aim and feet toward the beam. It is the figure's tilt only; the body for walls, hits and
 * the camera does not change. When the beam stops, the figure turns upright again within POSE_TURN_TIME.
 */
import type { Vec3 } from "../sim/simulation";

/** Spec 007d (Tuning): seconds the figure takes at most to turn between two tilts, even from head down. */
export const POSE_TURN_TIME = 0.15;
/** The largest turn: from standing on its feet to standing on its head. */
const HALF_TURN = Math.PI;
/** Fastest turn, in radians per second: a half turn in POSE_TURN_TIME. */
const TURN_RATE = HALF_TURN / POSE_TURN_TIME;

/** Radians the figure tilts forward from upright to lie along the unit `direction`: 0 straight up, PI/2 level, PI straight down. */
export function flightTilt(direction: Vec3): number {
  return Math.acos(Math.min(1, Math.max(-1, direction.y)));
}

/** The tilt after `dt` seconds of turning from `current` toward `target` at the turn rate, never past it. */
export function nextTilt(current: number, target: number, dt: number): number {
  const step = TURN_RATE * dt;
  if (Math.abs(target - current) <= step) return target;
  return current + Math.sign(target - current) * step;
}
