/**
 * Spec 006 items 6 and 7: natural shadow and the player's camera view, as plain logic.
 * Both use the Stage only (Simulation.freeDistance ignores the Character and every Enemy body).
 */
import type { Vec3 } from "./attacks";
import { SUN_DIRECTION } from "./config";

/** How far a straight line from a point goes before it hits the Stage (Simulation.freeDistance). */
export type FreeDistance = (from: Vec3, direction: Vec3, maxDistance: number) => number;

/** The camera as the game sees it: where it is, where it looks, half its vertical opening and the screen shape. */
export interface CameraView {
  readonly origin: Vec3;
  /** Unit vector. */
  readonly forward: Vec3;
  /** Half the vertical field of view, in radians. */
  readonly halfFovY: number;
  /** Screen width over height. */
  readonly aspect: number;
}

/** Longer than any line across the Stage toward the sun. */
const SUN_RAY_LENGTH = 300;
/** A hit this close to the end of a line is the target itself, not something in the way (metres). */
const LINE_SLACK = 0.05;
const EPSILON = 1e-9;

/** Item 6: the straight line from `point` toward the sun hits a box, Pillar, platform or wall. */
export function inShadow(point: Vec3, free: FreeDistance): boolean {
  return free(point, SUN_DIRECTION, SUN_RAY_LENGTH) < SUN_RAY_LENGTH;
}

/** Inside the camera's picture: in front of it, within the vertical opening and the opening the screen shape gives. */
export function inPicture(point: Vec3, view: CameraView): boolean {
  const f = view.forward;
  const d = { x: point.x - view.origin.x, y: point.y - view.origin.y, z: point.z - view.origin.z };
  const depth = d.x * f.x + d.y * f.y + d.z * f.z;
  if (depth <= EPSILON) return false;
  // The camera never rolls: its right is flat, its up is square to both.
  const rightLength = Math.hypot(f.z, f.x);
  if (rightLength < EPSILON) return false; // looking straight up or down: never happens with the pitch limits
  const right = { x: -f.z / rightLength, y: 0, z: f.x / rightLength };
  const up = { x: right.y * f.z - right.z * f.y, y: right.z * f.x - right.x * f.z, z: right.x * f.y - right.y * f.x };
  const across = d.x * right.x + d.z * right.z;
  const high = d.x * up.x + d.y * up.y + d.z * up.z;
  const tanY = Math.tan(view.halfFovY);
  return Math.abs(high) <= depth * tanY && Math.abs(across) <= depth * tanY * view.aspect;
}

/** Nothing of the Stage on the straight line from `from` to `to`. */
export function lineClear(from: Vec3, to: Vec3, free: FreeDistance): boolean {
  const d = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z };
  const length = Math.hypot(d.x, d.y, d.z);
  if (length <= LINE_SLACK) return true;
  const direction = { x: d.x / length, y: d.y / length, z: d.z / length };
  return free(from, direction, length) >= length - LINE_SLACK;
}

/**
 * Item 7: seen = its centre is in the picture, the camera's line to it is clear, and it is not in shadow.
 * `head` is the top of its head, where shadow is checked (reading 5); it defaults to the centre.
 */
export function isSeen(centre: Vec3, view: CameraView, free: FreeDistance, head: Vec3 = centre): boolean {
  return inPicture(centre, view) && lineClear(view.origin, centre, free) && !inShadow(head, free);
}
