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

/** Spec 014 reading 10 (Tuning): how far a plain figure leans into regular and into fast Flight, in radians. */
export const REGULAR_FLIGHT_LEAN = 0.65;
export const FAST_FLIGHT_LEAN = 1.3;
/** Spec 014 (Tuning): the figure turns from upright to flat (a quarter turn) in this many seconds. */
const FLIGHT_BLEND_SECONDS = 0.3;
export const FLIGHT_TURN_RATE = Math.PI / 2 / FLIGHT_BLEND_SECONDS;

/** Spec 014 reading 10: how a plain figure shows Flight: not at all, upright, or leaning into it a little or nearly flat. */
export type FlightLook = "off" | "hover" | "regular" | "fast";
const FLIGHT_LEANS: Readonly<Record<Exclude<FlightLook, "off">, number>> = { hover: 0, regular: REGULAR_FLIGHT_LEAN, fast: FAST_FLIGHT_LEAN };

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
 * Spec 014: the feet beam's lean wins while it fires (`beamDirection`); in Flight a plain figure leans into it; otherwise upright, as before.
 */
export function flightPoseTarget(beamDirection: Vec3 | null, look: FlightLook): PoseTarget {
  if (beamDirection) return { target: flightTilt(beamDirection), rate: undefined };
  if (look !== "off") return { target: FLIGHT_LEANS[look], rate: FLIGHT_TURN_RATE };
  return { target: 0, rate: undefined };
}

/** Spec 014 reading 9: the look follows how he really moves, so without level speed he hovers, whatever keys are held. */
export function lookOfFlight(state: { readonly inFlight: boolean; readonly flightFast: boolean }, levelSpeed: number): FlightLook {
  if (!state.inFlight) return "off";
  if (levelSpeed <= MOVING_SPEED) return "hover";
  return state.flightFast ? "fast" : "regular";
}
