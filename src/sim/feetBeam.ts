/**
 * Spec 007c v3 behaviour 2: the feet beam as plain logic with no physics: when it fires, the push's direction,
 * whom the beam touches and when they are hurt. Combat pushes the Character (Simulation.thrust) and deals the damage;
 * spiritKi drains the ki.
 */
import { rayHitsTarget, type Target } from "./attacks";
import type { Vec2 } from "./movement";
import type { Vec3 } from "./simulation";
import { getMoveStats } from "./spiritConfig";
import { CHARACTER_RADIUS } from "./config";

/** Below this flat length an aim counts as straight up or down. */
const FLAT_EPSILON = 1e-6;
/** Float slack when fixed steps add up to the hit interval. */
const TIME_EPSILON = 1e-9;
/** How far ahead of the body's side a wall counts as touching it, in metres. */
const WALL_TOUCH = CHARACTER_RADIUS + 0.1;

/** The least upward angle of the push on the ground, in radians. */
function minLift(): number {
  return (getMoveStats("feetBeam").minLiftDegrees * Math.PI) / 180;
}

function normalize(v: Vec3): Vec3 {
  const length = Math.hypot(v.x, v.y, v.z);
  return { x: v.x / length, y: v.y / length, z: v.z / length };
}

/** Spec 007d v2 reading 7: the push speed (m/s) after `heldSeconds` of this press, growing evenly to the top. */
export function beamSpeed(heldSeconds: number): number {
  const stats = getMoveStats("feetBeam");
  const share = Math.min(1, Math.max(0, heldSeconds) / stats.rampTime);
  return stats.startSpeed + (stats.topSpeed - stats.startSpeed) * share;
}

/**
 * Reading 2: in the air the push follows the aim exactly. On the ground an aim below the least upward angle is
 * lifted to it, keeping its flat heading (or `facing`, when the aim points straight down).
 */
export function feetBeamDirection(aim: Vec3, grounded: boolean, facing: Vec2): Vec3 {
  const unit = normalize(aim);
  const lift = minLift();
  if (!grounded || unit.y >= Math.sin(lift)) return unit;
  const flat = Math.hypot(unit.x, unit.z);
  const heading = flat > FLAT_EPSILON ? { x: unit.x / flat, z: unit.z / flat } : facing;
  const cos = Math.cos(lift);
  return { x: heading.x * cos, y: Math.sin(lift), z: heading.z * cos };
}

/**
 * Spec 007c v4 W10: pushed against a wall in the air, the push keeps only its flat part, so Spirit Warrior stays
 * pressed there instead of sliding up or down the wall. `freeAhead` is the free distance from the body's centre.
 */
export function pressedAgainstWall(direction: Vec3, grounded: boolean, freeAhead: (heading: Vec3, max: number) => number): Vec3 {
  const flat = Math.hypot(direction.x, direction.z);
  if (grounded || flat <= FLAT_EPSILON) return direction;
  const heading = { x: direction.x / flat, y: 0, z: direction.z / flat };
  return freeAhead(heading, WALL_TOUCH) < WALL_TOUCH ? heading : direction;
}

/** How far along the aim's line of sight `point` lies (negative behind the camera). */
export function distanceAlongAim(aim: { readonly origin: Vec3; readonly direction: Vec3 }, point: Vec3): number {
  const { origin, direction } = aim;
  return (point.x - origin.x) * direction.x + (point.y - origin.y) * direction.y + (point.z - origin.z) * direction.z;
}

/** The unit direction from `from` to the point `distance` along the aim; the aim itself when that point is too close. */
export function towardAimPoint(from: Vec3, aim: { readonly origin: Vec3; readonly direction: Vec3 }, distance: number, minLength: number): Vec3 {
  const { origin, direction } = aim;
  const d = { x: origin.x + direction.x * distance - from.x, y: origin.y + direction.y * distance - from.y, z: origin.z + direction.z * distance - from.z };
  const length = Math.hypot(d.x, d.y, d.z);
  return length < minLength ? direction : { x: d.x / length, y: d.y / length, z: d.z / length };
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
  return control.pressed && control.ki >= getMoveStats("feetBeam").startKi;
}

/** Reading 7: the ids of every Enemy body the beam's thickness touches from `feet` along `direction` up to `length`. */
export function beamTouches(feet: Vec3, direction: Vec3, length: number, targets: readonly Target[]): number[] {
  return targets.filter((t) => rayHitsTarget(feet, direction, length, t, getMoveStats("feetBeam").radius) !== null).map((t) => t.id);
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
      next.set(id, left + getMoveStats("feetBeam").hitInterval);
    } else next.set(id, left);
  }
  return { timers: next, hits };
}
