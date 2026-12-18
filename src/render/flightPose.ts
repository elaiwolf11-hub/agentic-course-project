/**
 * Spec 007d behaviour 3 and reading 6: the flying pose. While the feet beam fires, Spirit Warrior's figure lies along
 * its flight, head toward the aim and feet toward the beam. It is the figure's tilt only; the body for walls, hits and
 * the camera does not change. When the beam stops, the figure turns upright again within POSE_TURN_TIME.
 */
import { MOVING_SPEED } from "../sim/config";
import type { Vec3 } from "../sim/simulation";

/** Spec 007d (Tuning): seconds the figure takes at most to turn between two tilts, even from head down. */
export const POSE_TURN_TIME = 0.15;
/** The largest turn: from standing on its feet to standing on its head. */
const HALF_TURN = Math.PI;
/** Fastest turn, in radians per second: a half turn in POSE_TURN_TIME. */
const TURN_RATE = HALF_TURN / POSE_TURN_TIME;

/** Spec 014 v3 (Tuning): his lean into the flight while he moves in slow Flight, in radians (about 37 degrees). */
export const SLOW_FLIGHT_LEAN = 0.65;
/** Spec 014 v3 (Tuning): his lean in fast Flight: nearly flat, chest and head up (about 75 degrees). */
export const FAST_FLIGHT_LEAN = 1.3;
/** Spec 014 (Tuning): seconds the blend between Flight's poses takes. */
export const FLIGHT_BLEND_SECONDS = 0.3;
/** Spec 014: the figure turns from upright to flat (a quarter turn) in the blend time. */
export const FLIGHT_TURN_RATE = Math.PI / 2 / FLIGHT_BLEND_SECONDS;

/** Spec 014 v3 behaviour 2: the tilt of Flight: upright while he hovers, leaning into the flight while he moves. */
export function flightLean(look: "hover" | "slow" | "fast"): number {
  if (look === "fast") return FAST_FLIGHT_LEAN;
  return look === "slow" ? SLOW_FLIGHT_LEAN : 0;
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
export function flightPoseTarget(beamDirection: Vec3 | null, look: "off" | "hover" | "slow" | "fast"): PoseTarget {
  if (beamDirection) return { target: flightTilt(beamDirection), rate: undefined };
  if (look !== "off") return { target: flightLean(look), rate: FLIGHT_TURN_RATE };
  return { target: 0, rate: undefined };
}

/**
 * Spec 014 v3: which of Flight's looks shows. Fast with Shift (reading 2); slow while he moves level faster than
 * MOVING_SPEED (as the run starts on the ground); otherwise he hovers, playing his idle moves.
 */
export function lookOfFlight(state: { readonly inFlight: boolean; readonly flightFast: boolean }, levelSpeed: number): "off" | "hover" | "slow" | "fast" {
  if (!state.inFlight) return "off";
  if (state.flightFast) return "fast";
  return levelSpeed > MOVING_SPEED ? "slow" : "hover";
}
