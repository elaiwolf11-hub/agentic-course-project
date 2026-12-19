import type { Vec3 } from "./camera";
import { lengthOf } from "./flight";

/** A body against him: the direction from its nearest point to him, and how much nearer he may still come (metres). */
export type BodyAgainstHim = { readonly normal: Vec3; readonly room: number };

/** Rounding allowed on top of the room (metres in one step). */
const ROUNDING = 1e-6;
/** Below this, two bodies face him from the same or opposite sides: they have no line where they meet. */
const PARALLEL = 1e-6;
/**
 * The room is there to glide past a body, not to head into it: at most this share of a move's length may go towards the body (30 degrees).
 * Without this he creeps into the gap, is blocked, gets pushed back and starts again, and flickers between hover and fly.
 */
const STEEPEST_GLIDE = 0.5;
const STAY: Vec3 = { x: 0, y: 0, z: 0 };

export const dot = (a: Vec3, b: Vec3): number => a.x * b.x + a.y * b.y + a.z * b.z;
/** `a`, moved by `by` along `way`. */
export const plus = (a: Vec3, way: Vec3, by: number): Vec3 => ({ x: a.x + by * way.x, y: a.y + by * way.y, z: a.z + by * way.z });
const cross = (a: Vec3, b: Vec3): Vec3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });

/**
 * The most of `desired` that runs into none of the bodies against him: the whole move, the move along one body, or the
 * move along the line where two of them meet; else he stays. Every body in the Stage is a box or a capsule, with no
 * hollows, so a move that does not go past a body's nearest point cannot enter it anywhere.
 */
export function longestWayPast(desired: Vec3, bodies: readonly BodyAgainstHim[]): Vec3 {
  const alongOne = bodies.map(({ normal }) => plus(desired, normal, -dot(desired, normal) / dot(normal, normal)));
  const alongTwo = bodies.flatMap((a, i) =>
    bodies.slice(i + 1).flatMap((b) => {
      const line = cross(a.normal, b.normal);
      const size = dot(line, line);
      return size > PARALLEL ? [plus(STAY, line, dot(desired, line) / size)] : [];
    }),
  );
  return [desired, ...alongOne, ...alongTwo]
    .filter((way) => bodies.every(({ normal, room }) => dot(way, normal) >= -Math.min(room, lengthOf(way) * STEEPEST_GLIDE) - ROUNDING))
    .reduce((best, way) => (lengthOf(way) > lengthOf(best) ? way : best), STAY);
}
