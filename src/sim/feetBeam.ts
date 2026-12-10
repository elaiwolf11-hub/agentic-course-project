/**
 * Spec 007c v3 behaviour 2: the feet beam as plain logic with no physics: when it fires, the push's direction,
 * whom the beam touches and when they are hurt. Combat pushes the Character (Simulation.thrust) and deals the damage;
 * spiritKi drains the ki.
 */
import { rayHitsTarget, type Target } from "./attacks";
import type { Vec2 } from "./movement";
import type { Vec3 } from "./simulation";
import { FEET_BEAM_HIT_INTERVAL, FEET_BEAM_MIN_LIFT_DEGREES, FEET_BEAM_RADIUS, FEET_BEAM_START_KI } from "./spiritConfig";

const MIN_LIFT = (FEET_BEAM_MIN_LIFT_DEGREES * Math.PI) / 180;
/** Below this flat length an aim counts as straight up or down. */
const FLAT_EPSILON = 1e-6;
/** Float slack when fixed steps add up to the hit interval. */
const TIME_EPSILON = 1e-9;

function normalize(v: Vec3): Vec3 {
  const length = Math.hypot(v.x, v.y, v.z);
  return { x: v.x / length, y: v.y / length, z: v.z / length };
}

/**
 * Reading 2: in the air the push follows the aim exactly. On the ground an aim below the least upward angle is
 * lifted to it, keeping its flat heading (or `facing`, when the aim points straight down).
 */
export function feetBeamDirection(aim: Vec3, grounded: boolean, facing: Vec2): Vec3 {
  const unit = normalize(aim);
  if (!grounded || unit.y >= Math.sin(MIN_LIFT)) return unit;
  const flat = Math.hypot(unit.x, unit.z);
  const heading = flat > FLAT_EPSILON ? { x: unit.x / flat, z: unit.z / flat } : facing;
  const cos = Math.cos(MIN_LIFT);
  return { x: heading.x * cos, y: Math.sin(MIN_LIFT), z: heading.z * cos };
}

/** What decides the beam this step. */
export interface BeamControl {
  /** Space went down with Ctrl since the last step (a new press, not a held key's repeat). */
  readonly pressed: boolean;
  /** That press is still held, with Ctrl. */
  readonly held: boolean;
  /** Not pinned and not charging (reading 6). */
  readonly free: boolean;
  readonly ki: number;
  /** An Enemy's hit threw the Character since the last step. */
  readonly thrown: boolean;
}

/**
 * Reading 5: a beam starts on a new press with ki and goes on while the keys stay down. A hit, a pin, charging or
 * empty ki stops it, and after a stop only a new press starts it again.
 */
export function nextBeamOn(on: boolean, control: BeamControl): boolean {
  if (control.thrown || !control.free || control.ki <= 0) return false;
  if (on) return control.held;
  return control.pressed && control.ki >= FEET_BEAM_START_KI;
}

/** Reading 7: the ids of every Enemy body the beam's thickness touches from `feet` along `direction` up to `length`. */
export function beamTouches(feet: Vec3, direction: Vec3, length: number, targets: readonly Target[]): number[] {
  return targets.filter((t) => rayHitsTarget(feet, direction, length, t, FEET_BEAM_RADIUS) !== null).map((t) => t.id);
}

/**
 * Reading 7: an Enemy is hurt the step the beam first touches it, then every hit interval while it stays touched.
 * `timers` holds the seconds until each touched Enemy's next hit; an Enemy the beam no longer touches is dropped.
 */
export function stepBeamHits(
  timers: ReadonlyMap<number, number>,
  touched: readonly number[],
  dt: number,
): { timers: ReadonlyMap<number, number>; hits: number[] } {
  const next = new Map<number, number>();
  const hits: number[] = [];
  for (const id of touched) {
    const left = timers.has(id) ? (timers.get(id) ?? 0) - dt : 0;
    if (left <= TIME_EPSILON) {
      hits.push(id);
      next.set(id, left + FEET_BEAM_HIT_INTERVAL);
    } else next.set(id, left);
  }
  return { timers: next, hits };
}
