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

/** Spec 014 (Tuning): his forward lean in the hover pose, in radians (about 9 degrees). */
export const HOVER_LEAN = 0.15;
/** Spec 014 (Tuning): seconds the blend between the hover and the flat pose takes. */
export const FLIGHT_BLEND_SECONDS = 0.3;
/** Spec 014: the figure turns from upright to flat (a quarter turn) in the blend time. */
export const FLIGHT_TURN_RATE = Math.PI / 2 / FLIGHT_BLEND_SECONDS;

/** Spec 014 behaviour 2: the tilt of Flight: slightly forward in the hover, flat in fast Flight. */
export function flightLean(fast: boolean): number {
  return fast ? Math.PI / 2 : HOVER_LEAN;
}

/** Radians the figure tilts forward from upright to lie along the unit `direction`: 0 straight up, PI/2 level, PI straight down. */
export function flightTilt(direction: Vec3): number {
  return Math.acos(Math.min(1, Math.max(-1, direction.y)));
}

/** The tilt after `dt` seconds of turning from `current` toward `target` at `rate` (radians per second), never past it. */
export function nextTilt(current: number, target: number, dt: number, rate = TURN_RATE): number {
  const step = rate * dt;
  if (Math.abs(target - current) <= step) return target;
  return current + Math.sign(target - current) * step;
}

/** The lean the figure turns to, and how fast (undefined: the feet beam's turn rate). */
export interface PoseTarget {
  readonly target: number;
  readonly rate: number | undefined;
}

/**
 * Spec 014: the feet beam's lean wins while it fires (`beamDirection`); in Flight the hover or the flat lean, turned to
 * over the blend time; otherwise upright, as before.
 */
export function flightPoseTarget(beamDirection: Vec3 | null, inFlight: boolean, fast: boolean): PoseTarget {
  if (beamDirection) return { target: flightTilt(beamDirection), rate: undefined };
  if (inFlight) return { target: flightLean(fast), rate: FLIGHT_TURN_RATE };
  return { target: 0, rate: undefined };
}
