/**
 * Spec 007c behaviour 2: the feet blast's direction and the flash's reach, as plain logic with no physics.
 * Combat spends the ki (spiritKi), launches the Character (Simulation.launch) and deals the flash damage.
 */
import type { Target } from "./attacks";
import type { Vec2 } from "./movement";
import type { Vec3 } from "./simulation";
import { FEET_BLAST_MIN_LIFT_DEGREES, FEET_FLASH_REACH } from "./spiritConfig";

const MIN_LIFT = (FEET_BLAST_MIN_LIFT_DEGREES * Math.PI) / 180;
/** Below this flat length an aim counts as straight up or down. */
const FLAT_EPSILON = 1e-6;

function normalize(v: Vec3): Vec3 {
  const length = Math.hypot(v.x, v.y, v.z);
  return { x: v.x / length, y: v.y / length, z: v.z / length };
}

/**
 * Reading 2: in the air the launch follows the aim exactly. On the ground an aim below the least upward angle is
 * lifted to it, keeping its flat heading (or `facing`, when the aim points straight down).
 */
export function feetBlastDirection(aim: Vec3, grounded: boolean, facing: Vec2): Vec3 {
  const unit = normalize(aim);
  if (!grounded || unit.y >= Math.sin(MIN_LIFT)) return unit;
  const flat = Math.hypot(unit.x, unit.z);
  const heading = flat > FLAT_EPSILON ? { x: unit.x / flat, z: unit.z / flat } : facing;
  const cos = Math.cos(MIN_LIFT);
  return { x: heading.x * cos, y: Math.sin(MIN_LIFT), z: heading.z * cos };
}

/** Metres from a point to the surface of a target's upright cylinder (0 inside it). */
function distanceToBody(point: Vec3, target: Target): number {
  const flat = Math.max(0, Math.hypot(point.x - target.position.x, point.z - target.position.z) - target.radius);
  const up = Math.max(0, Math.abs(point.y - target.position.y) - target.halfHeight);
  return Math.hypot(flat, up);
}

/** Reading 5: the ids of every Enemy body within the flash's reach of the feet. */
export function feetFlashTargets(feet: Vec3, targets: readonly Target[]): number[] {
  return targets.filter((t) => distanceToBody(feet, t) <= FEET_FLASH_REACH).map((t) => t.id);
}
