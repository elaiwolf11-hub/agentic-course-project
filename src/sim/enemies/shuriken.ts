/**
 * Spec 006 item 14: the shuriken. Flies straight at where the Character's centre was at the throw, does not steer,
 * stops at the first box, Pillar, platform, wall or the Character, or after its range. It passes through Enemies.
 */
import { rayHitsTarget, type ObstacleDistance, type Target, type Vec3 } from "../attacks";
import { NINJA_TUNING as T } from "./ninjaTuning";

export interface ShurikenState {
  readonly id: number;
  readonly position: Vec3;
  /** Unit vector. */
  readonly direction: Vec3;
  readonly traveled: number;
}

export interface ShurikenStep {
  /** The shuriken still flying, or null when it stopped this step. */
  readonly shuriken: ShurikenState | null;
  /** It touched the Character this step. */
  readonly hitCharacter: boolean;
}

const EPSILON = 1e-9;

/** A shuriken leaving `from` at `at`, or null if the two points are the same. */
export function throwShuriken(id: number, from: Vec3, at: Vec3): ShurikenState | null {
  const d = { x: at.x - from.x, y: at.y - from.y, z: at.z - from.z };
  const length = Math.hypot(d.x, d.y, d.z);
  if (length < EPSILON) return null;
  return { id, position: from, direction: { x: d.x / length, y: d.y / length, z: d.z / length }, traveled: 0 };
}

/** One step of flight against the Stage (`obstacle`) and the Character (`character`). */
export function stepShuriken(shuriken: ShurikenState, dt: number, character: Target, obstacle: ObstacleDistance): ShurikenStep {
  const stepLength = Math.min(T.shurikenSpeed * dt, T.shurikenRange - shuriken.traveled);
  const wall = obstacle(shuriken.position, shuriken.direction, stepLength);
  const hit = rayHitsTarget(shuriken.position, shuriken.direction, stepLength, character, T.shurikenRadius);
  if (hit !== null && hit <= wall) return { shuriken: null, hitCharacter: true };
  if (wall < stepLength) return { shuriken: null, hitCharacter: false };
  const traveled = shuriken.traveled + stepLength;
  if (traveled >= T.shurikenRange - EPSILON) return { shuriken: null, hitCharacter: false };
  const { position: p, direction: d } = shuriken;
  const position = { x: p.x + d.x * stepLength, y: p.y + d.y * stepLength, z: p.z + d.z * stepLength };
  return { shuriken: { ...shuriken, position, traveled }, hitCharacter: false };
}
