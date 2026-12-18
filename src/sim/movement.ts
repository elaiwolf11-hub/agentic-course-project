import { ACCELERATION, MOVING_EPSILON } from "./config";
import type { SimInput } from "./input";

export interface Vec2 {
  readonly x: number;
  readonly z: number;
}

export const ZERO_VEC2: Vec2 = { x: 0, z: 0 };

/** Unit vector the camera looks along on the ground plane. */
export function cameraForward(yaw: number): Vec2 {
  return { x: -Math.sin(yaw), z: -Math.cos(yaw) };
}

/** Unit vector pointing to the camera's right on the ground plane. */
export function cameraRight(yaw: number): Vec2 {
  return { x: Math.cos(yaw), z: -Math.sin(yaw) };
}

/** How W and S, and A and D, add up: 1 ahead or to the right, -1 the other way, 0 for both or neither. */
export function inputAxes(input: SimInput): { readonly ahead: number; readonly aside: number } {
  return { ahead: (input.forward ? 1 : 0) - (input.back ? 1 : 0), aside: (input.right ? 1 : 0) - (input.left ? 1 : 0) };
}

/** Direction the keys ask for, relative to the camera. Unit length, or zero when no key is held. */
export function inputDirection(input: SimInput): Vec2 {
  const { ahead, aside } = inputAxes(input);
  if (ahead === 0 && aside === 0) return ZERO_VEC2;
  const f = cameraForward(input.yaw);
  const r = cameraRight(input.yaw);
  const x = f.x * ahead + r.x * aside;
  const z = f.z * ahead + r.z * aside;
  const length = Math.hypot(x, z);
  return { x: x / length, z: z / length };
}

/**
 * Moves `current` toward `target` by at most `acceleration * dt` (vector approach, so diagonals work too).
 * Spec 007c reading 1: a faster run passes its own acceleration, so it reaches top speed in the same time.
 */
export function approachVelocity(current: Vec2, target: Vec2, dt: number, acceleration: number = ACCELERATION): Vec2 {
  const dx = target.x - current.x;
  const dz = target.z - current.z;
  const distance = Math.hypot(dx, dz);
  const maxDelta = acceleration * dt;
  if (distance <= maxDelta) return target;
  const scale = maxDelta / distance;
  return { x: current.x + dx * scale, z: current.z + dz * scale };
}

export function speedOf(v: Vec2): number {
  return Math.hypot(v.x, v.z);
}

export function isMoving(v: Vec2): boolean {
  return speedOf(v) > MOVING_EPSILON;
}

export function scaleVec2(v: Vec2, factor: number): Vec2 {
  return { x: v.x * factor, z: v.z * factor };
}

export function normalizeVec2(v: Vec2): Vec2 {
  const length = speedOf(v);
  return length === 0 ? ZERO_VEC2 : { x: v.x / length, z: v.z / length };
}
