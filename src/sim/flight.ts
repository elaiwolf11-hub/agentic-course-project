/**
 * Spec 014: Flight, one piece a Character is given (criterion 12). A Character flies when its kit has Flight stats;
 * the Simulation reads them and nothing else knows which Character it is. F starts and stops it, W and S fly
 * along the camera's line of sight, A and D level, Space goes up, X goes down, Shift held flies fast. There is no gravity in
 * Flight and it costs no ki.
 */
import type { Vec3 } from "./camera";
import type { SimInput } from "./input";
import { cameraForward, cameraRight, inputAxes } from "./movement";

/** A Character's Flight numbers (all Tuning, spec 014). */
export interface FlightStats {
  /** Speed of regular Flight, in m/s. */
  readonly slowSpeed: number;
  /** Speed of fast Flight (Shift held), in m/s. */
  readonly fastSpeed: number;
  /** Speed straight up and down (Space, X) in regular and in fast Flight, in m/s. */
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

/** A push (a hit, the feet beam) ends the take-off: what is left of the rise never comes later. */
export function endTakeOff(flight: FlightState): FlightState {
  return { ...flight, riseLeft: 0 };
}

/** Looking down this far (radians) and less, W still flies level: the camera's normal view looks down a little (Tuning). */
const LEVEL_LOOK_DOWN = 0.36;
/** Looking down this far (radians) and further, he flies exactly where the camera looks (Tuning). */
const EXACT_LOOK_DOWN = 0.8;
/** Seconds to reach the full speed, and to come to a stop, in regular and in fast Flight (Tuning). */
const SPEED_UP_SECONDS = { slow: 0.3, fast: 0.4 } as const;
const STOP_SECONDS = { slow: 0.35, fast: 0.5 } as const;
/** Faster than this many times the regular speed, he slows down as fast Flight does. */
const STILL_FAST = 1.1;
/** A take-off this near its end (metres) is over. */
const RISE_DONE = 0.01;

const STILL: Vec3 = { x: 0, y: 0, z: 0 };
/** The size of a vector: metres, or m/s for a speed. */
export const lengthOf = ({ x, y, z }: Vec3): number => Math.hypot(x, y, z);
const scaled = ({ x, y, z }: Vec3, by: number): Vec3 => ({ x: x * by, y: y * by, z: z * by });

/** The pitch W flies along for the camera's pitch `look` (radians, both positive downwards; reading 1). */
export function flightPitch(look: number): number {
  if (look <= 0 || look >= EXACT_LOOK_DOWN) return look;
  return (Math.max(0, look - LEVEL_LOOK_DOWN) / (EXACT_LOOK_DOWN - LEVEL_LOOK_DOWN)) * EXACT_LOOK_DOWN;
}

/** Where W/A/S/D fly him: W along the camera's line of sight, S the opposite way, A and D level. A unit direction, or zero. */
export function flightDirection(input: SimInput): Vec3 {
  const { ahead, aside } = inputAxes(input);
  if (ahead === 0 && aside === 0) return STILL;
  const pitch = flightPitch(input.pitch);
  const forward = cameraForward(input.yaw);
  const right = cameraRight(input.yaw);
  const level = ahead * Math.cos(pitch);
  const way = { x: forward.x * level + right.x * aside, y: -ahead * Math.sin(pitch), z: forward.z * level + right.z * aside };
  return scaled(way, 1 / lengthOf(way));
}

/** The keys Flight reads in one step. */
interface FlightKeys {
  /** The unit direction W/A/S/D fly him (`flightDirection`), or zero. */
  readonly wanted: Vec3;
  readonly up: boolean;
  readonly down: boolean;
  readonly fast: boolean;
}

/** Reading 2: fast Flight is Shift held with any key that moves him; Shift alone is the hover. */
export function isFastFlight(keys: FlightKeys): boolean {
  return keys.fast && (lengthOf(keys.wanted) > 0 || keys.up !== keys.down);
}

interface FlightMove {
  readonly velocity: Vec3;
  readonly flight: FlightState;
}

/** The speed of the take-off rise: as fast as he climbs, slowing so that he stops where the rise ends. */
function riseSpeed(riseLeft: number, stats: FlightStats): number {
  const slowing = stats.slowSpeed / STOP_SECONDS.slow;
  return Math.min(stats.slowClimb, Math.sqrt(2 * slowing * riseLeft));
}

/** The velocity the keys ask for. Space and X add to where W/A/S/D fly him, never past the speed he flies at (reading 7). */
function wantedVelocity(flight: FlightState, stats: FlightStats, keys: FlightKeys): Vec3 {
  const fast = isFastFlight(keys);
  const speed = fast ? stats.fastSpeed : stats.slowSpeed;
  const climb = fast ? stats.fastClimb : stats.slowClimb;
  const steer = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);
  const rise = steer === 0 ? riseSpeed(flight.riseLeft, stats) : steer * climb;
  const flown = scaled(keys.wanted, speed);
  const takesOff = flight.riseLeft > 0 && steer === 0; // the take-off ends first; only then W flies him down
  const sum = { ...flown, y: (takesOff ? Math.max(0, flown.y) : flown.y) + rise };
  return scaled(sum, speed / Math.max(speed, lengthOf(sum)));
}

/** One step of Flight's own movement: his velocity eases to what the keys ask for, so he swings into a turn and glides to a stop. */
export function flightMove(flight: FlightState, stats: FlightStats, keys: FlightKeys, velocity: Vec3, dt: number): FlightMove {
  const target = wantedVelocity(flight, stats, keys);
  const pace = isFastFlight(keys) || lengthOf(velocity) > stats.slowSpeed * STILL_FAST ? "fast" : "slow";
  const top = pace === "fast" ? stats.fastSpeed : stats.slowSpeed;
  const seconds = lengthOf(target) > 0 ? SPEED_UP_SECONDS : STOP_SECONDS;
  const next = eased(velocity, target, (top / seconds[pace]) * dt);
  const riseLeft = keys.up || keys.down ? 0 : Math.max(0, flight.riseLeft - Math.max(0, next.y) * dt);
  return { velocity: next, flight: { ...flight, riseLeft: riseLeft < RISE_DONE ? 0 : riseLeft } };
}

/** `from`, changed by at most `most` towards `to`. */
function eased(from: Vec3, to: Vec3, most: number): Vec3 {
  const change = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z };
  const size = lengthOf(change);
  if (size <= most) return to;
  const part = scaled(change, most / size);
  return { x: from.x + part.x, y: from.y + part.y, z: from.z + part.z };
}

/** Spec 014: the F3 line of a Character that can fly. */
export function flightDebugLine(state: { readonly inFlight: boolean; readonly flightFast: boolean }): string {
  if (!state.inFlight) return "flight: off";
  return state.flightFast ? "flight: fast" : "flight: slow";
}
