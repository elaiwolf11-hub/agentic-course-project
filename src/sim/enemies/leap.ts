/**
 * Spec 005 items 3 to 7: the Brute's leap as plain logic. Positions here are feet spots (the bottom of the body).
 * The flight is solved with the same discrete update the Brute's body uses, so the solved arc is the flown arc.
 */
import type { Vec3 } from "../attacks";
import { BRUTE_TUNING } from "./bruteTuning";

const LEAP = BRUTE_TUNING.leap;
/** No flight is longer than this many steps (a 15 m leap takes under 60). */
const MAX_FLIGHT_STEPS = 600;

/** The target is 5 to 15 m away flat and no more than 4 m above the Brute's feet. */
export function leapWindowOk(selfFeet: Vec3, targetFeet: Vec3): boolean {
  const flat = Math.hypot(targetFeet.x - selfFeet.x, targetFeet.z - selfFeet.z);
  return flat >= LEAP.minRange && flat <= LEAP.maxRange && targetFeet.y - selfFeet.y <= LEAP.maxRise;
}

export interface LeapSolution {
  /** Launch velocity in m/s: the take-off step moves by velocity * dt, later steps lose gravity * dt of upward speed first. */
  readonly velocity: Vec3;
  /** The feet spot at take-off and after every step until it comes down to the target height. */
  readonly path: readonly Vec3[];
}

/** The launch speed that peaks about LEAP.peak above take-off and comes down on `toFeet`, straight along the line. */
export function solveLeap(fromFeet: Vec3, toFeet: Vec3, dt: number): LeapSolution {
  const gravity = BRUTE_TUNING.jumpGravity;
  const vy = Math.sqrt(2 * gravity * LEAP.peak);
  const steps = stepsToComeDown(vy, toFeet.y - fromFeet.y, gravity, dt);
  const dx = toFeet.x - fromFeet.x;
  const dz = toFeet.z - fromFeet.z;
  const velocity = { x: dx / (steps * dt), y: vy, z: dz / (steps * dt) };
  return { velocity, path: flightPath(fromFeet, velocity, Math.ceil(steps), gravity, dt) };
}

/** How many steps (with a fraction) until the feet come down through `rise` metres above take-off. */
function stepsToComeDown(vy: number, rise: number, gravity: number, dt: number): number {
  let y = 0;
  let speed = vy;
  for (let step = 1; step <= MAX_FLIGHT_STEPS; step++) {
    if (step > 1) speed -= gravity * dt;
    const next = y + speed * dt;
    if (speed < 0 && next <= rise) return step - 1 + (y - rise) / (y - next);
    y = next;
  }
  return MAX_FLIGHT_STEPS;
}

function flightPath(from: Vec3, velocity: Vec3, steps: number, gravity: number, dt: number): Vec3[] {
  const path: Vec3[] = [from];
  let p = from;
  let speed = velocity.y;
  for (let step = 1; step <= steps; step++) {
    if (step > 1) speed -= gravity * dt;
    p = { x: p.x + velocity.x * dt, y: p.y + speed * dt, z: p.z + velocity.z * dt };
    path.push(p);
  }
  return path;
}
