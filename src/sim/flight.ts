/**
 * Spec 014: Flight, one piece a Character is given (criterion 12). A Character flies when its kit has Flight stats;
 * the Simulation reads them and nothing else knows which Character it is. F starts and stops it, Space goes up, X goes
 * down, W/A/S/D move level, Shift held flies fast. There is no gravity in Flight and it costs no ki.
 */
import { ACCEL_TIME } from "./config";
import { approachVelocity, scaleVec2, type Vec2 } from "./movement";

/** A Character's Flight numbers (all Tuning, spec 014). */
export interface FlightStats {
  /** Level speed of slow Flight, in m/s. */
  readonly slowSpeed: number;
  /** Level speed of fast Flight (Shift held), in m/s. */
  readonly fastSpeed: number;
  /** Up and down speed (Space, X) in slow and in fast Flight, in m/s. */
  readonly slowClimb: number;
  readonly fastClimb: number;
  /** How far he rises on his own when Flight starts on the ground, in metres. */
  readonly takeOffRise: number;
}

/** Where Flight stands in one Simulation. */
export interface FlightState {
  readonly on: boolean;
  /** Metres of the take-off rise still to go (0 once he is up, and after a start in the air). */
  readonly riseLeft: number;
}

export const NOT_FLYING: FlightState = { on: false, riseLeft: 0 };

/** F: starts Flight (with the take-off rise when he stands on the ground), or ends it. */
export function toggleFlight(flight: FlightState, stats: FlightStats, grounded: boolean): FlightState {
  if (flight.on) return NOT_FLYING;
  return { on: true, riseLeft: grounded ? stats.takeOffRise : 0 };
}

/** The keys Flight reads in one step. */
export interface FlightKeys {
  /** The unit W/A/S/D direction along the camera, or zero. */
  readonly wanted: Vec2;
  readonly up: boolean;
  readonly down: boolean;
  readonly fast: boolean;
}

/** Reading 2: fast Flight is Shift held while he moves level; Shift with no W/A/S/D is the hover. */
export function isFastFlight(keys: FlightKeys): boolean {
  return keys.fast && (keys.wanted.x !== 0 || keys.wanted.z !== 0);
}

export interface FlightMove {
  readonly horizontal: Vec2;
  readonly vertical: number;
  readonly flight: FlightState;
}

/**
 * One step of Flight's own movement: level speed eases to the wanted speed as the run does, the height changes only with
 * Space and X (reading 1), and with neither he hovers. The take-off rise lifts him first, unless X is held.
 */
export function flightMove(flight: FlightState, stats: FlightStats, keys: FlightKeys, horizontal: Vec2, dt: number): FlightMove {
  const fast = isFastFlight(keys);
  const speed = fast ? stats.fastSpeed : stats.slowSpeed;
  const climb = fast ? stats.fastClimb : stats.slowClimb;
  const nextHorizontal = approachVelocity(horizontal, scaleVec2(keys.wanted, speed), dt, speed / ACCEL_TIME);
  const steer = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);
  if (flight.riseLeft > 0 && steer === 0) {
    const vertical = Math.min(climb, flight.riseLeft / dt);
    return { horizontal: nextHorizontal, vertical, flight: { ...flight, riseLeft: flight.riseLeft - vertical * dt } };
  }
  return { horizontal: nextHorizontal, vertical: steer * climb, flight: { ...flight, riseLeft: 0 } };
}

/** Spec 014: the F3 line of a Character that can fly. */
export function flightDebugLine(state: { readonly inFlight: boolean; readonly flightFast: boolean }): string {
  if (!state.inFlight) return "flight: off";
  return state.flightFast ? "flight: fast" : "flight: slow";
}
