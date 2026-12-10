/** Spec 004: the test Character's punch and ranged slash, as plain logic with no browser or physics. */
import { BODY_HEIGHT } from "./config";
import {
  PUNCH_COOLDOWN,
  PUNCH_HALF_ANGLE,
  PUNCH_REACH,
  SLASH_COOLDOWN,
  SLASH_RADIUS,
  SLASH_RANGE,
  SLASH_SPEED,
} from "./combatConfig";
import type { Vec2 } from "./movement";

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export type AttackKind = "punch" | "slash";

/** Seconds left before each attack can be used again; 0 means ready. */
export type Cooldowns = Readonly<Record<AttackKind, number>>;

const COOLDOWN_SECONDS: Cooldowns = { punch: PUNCH_COOLDOWN, slash: SLASH_COOLDOWN };

export function readyCooldowns(): Cooldowns {
  return { punch: 0, slash: 0 };
}

export function tickCooldowns(cooldowns: Cooldowns, dt: number): Cooldowns {
  return { punch: Math.max(0, cooldowns.punch - dt), slash: Math.max(0, cooldowns.slash - dt) };
}

/** Uses an attack if it is ready. During its cooldown nothing happens. */
export function tryAttack(cooldowns: Cooldowns, kind: AttackKind): { cooldowns: Cooldowns; fired: boolean } {
  if (cooldowns[kind] > 0) return { cooldowns, fired: false };
  return { cooldowns: { ...cooldowns, [kind]: COOLDOWN_SECONDS[kind] }, fired: true };
}

/** An Enemy body as attacks see it: an upright cylinder around `position` (its centre). */
export interface Target {
  readonly id: number;
  readonly position: Vec3;
  readonly radius: number;
  readonly halfHeight: number;
}

/** Metres of slack on the punch's height check (spec 005 item 10: the punch works from the Brute's head). */
const PUNCH_HEIGHT_SLACK = 0.1;

/** The ids of every target a punch from `origin` (the Character's centre) facing `facing` reaches. */
export function punchTargets(origin: Vec3, facing: Vec2, targets: readonly Target[]): number[] {
  const minFacingDot = Math.cos(PUNCH_HALF_ANGLE);
  return targets
    .filter((t) => {
      const dx = t.position.x - origin.x;
      const dz = t.position.z - origin.z;
      const distance = Math.hypot(dx, dz);
      if (distance - t.radius > PUNCH_REACH) return false;
      // The slack lets a Character standing on top of a target (with the physics contact gap) still reach it.
      if (Math.abs(t.position.y - origin.y) > t.halfHeight + BODY_HEIGHT / 2 + PUNCH_HEIGHT_SLACK) return false;
      if (distance <= t.radius) return true; // already touching
      return (dx * facing.x + dz * facing.z) / distance >= minFacingDot;
    })
    .map((t) => t.id);
}

const EPSILON = 1e-12;

/** The interval of the ray inside the slab lo..hi of one axis, or null. */
function axisInterval(origin: number, direction: number, lo: number, hi: number): [number, number] | null {
  if (Math.abs(direction) < EPSILON) return origin >= lo && origin <= hi ? [-Infinity, Infinity] : null;
  const a = (lo - origin) / direction;
  const b = (hi - origin) / direction;
  return a < b ? [a, b] : [b, a];
}

/** The interval of the ray inside an infinite upright cylinder of radius `radius` around (cx, cz), or null. */
function cylinderInterval(origin: Vec3, direction: Vec3, cx: number, cz: number, radius: number): [number, number] | null {
  const ox = origin.x - cx;
  const oz = origin.z - cz;
  const a = direction.x * direction.x + direction.z * direction.z;
  const c = ox * ox + oz * oz - radius * radius;
  if (a < EPSILON) return c <= 0 ? [-Infinity, Infinity] : null;
  const b = 2 * (ox * direction.x + oz * direction.z);
  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0) return null;
  const root = Math.sqrt(discriminant);
  return [(-b - root) / (2 * a), (-b + root) / (2 * a)];
}

/**
 * Distance along a ray (unit `direction`) to where it first touches the target's body, grown by `extra`
 * metres, or null if it does not within `maxDistance`. A ray starting inside the body returns 0.
 */
export function rayHitsTarget(origin: Vec3, direction: Vec3, maxDistance: number, target: Target, extra: number): number | null {
  const radius = target.radius + extra;
  const around = cylinderInterval(origin, direction, target.position.x, target.position.z, radius);
  const height = target.halfHeight + extra;
  const vertical = axisInterval(origin.y, direction.y, target.position.y - height, target.position.y + height);
  if (!around || !vertical) return null;
  const enter = Math.max(around[0], vertical[0], 0);
  const exit = Math.min(around[1], vertical[1], maxDistance);
  return enter <= exit ? enter : null;
}

/** The crescent of the ranged slash in flight. */
export interface SlashState {
  readonly position: Vec3;
  /** Unit direction of flight. */
  readonly direction: Vec3;
  /** Metres flown since launch. */
  readonly traveled: number;
}

export function launchSlash(position: Vec3, direction: Vec3): SlashState {
  return { position, direction, traveled: 0 };
}

/** How far a straight line can go from `from` along `direction` before it hits the Stage, up to `max`. */
export type ObstacleDistance = (from: Vec3, direction: Vec3, max: number) => number;

/** Something that flies in a straight line: the slash's crescent, or spec 007b's ki blast. */
export interface StraightShot {
  readonly position: Vec3;
  /** Unit direction of flight. */
  readonly direction: Vec3;
  /** Metres flown since launch. */
  readonly traveled: number;
}

/** How a straight shot flies: metres per second, how far before it fades, and how wide it is. */
export interface Flight {
  readonly speed: number;
  readonly range: number;
  readonly radius: number;
}

/**
 * Flies a straight shot for `dt` seconds. It stops at the first target or obstacle on its way (`hitId` is
 * the target hit and `hitAt` where it touched it, if any) or after `flight.range` metres; then `shot` is null.
 */
export function flyStraight<T extends StraightShot>(
  shot: T,
  flight: Flight,
  dt: number,
  targets: readonly Target[],
  obstacleDistance: ObstacleDistance,
): { shot: T | null; hitId: number | null; hitAt: Vec3 | null; wallAt?: Vec3 } {
  const stepLength = Math.min(flight.speed * dt, flight.range - shot.traveled);
  const wall = obstacleDistance(shot.position, shot.direction, stepLength);
  let hitId: number | null = null;
  let nearest = wall;
  for (const target of targets) {
    const t = rayHitsTarget(shot.position, shot.direction, stepLength, target, flight.radius);
    if (t !== null && t <= nearest) {
      nearest = t;
      hitId = target.id;
    }
  }
  const { position: p, direction: d } = shot;
  const along = (distance: number): Vec3 => ({ x: p.x + d.x * distance, y: p.y + d.y * distance, z: p.z + d.z * distance });
  if (hitId !== null) return { shot: null, hitId, hitAt: along(nearest) };
  // Spec 007c v3: where it met a wall or the ground, for the ki blast's burst (other shots ignore it).
  if (wall < stepLength) return { shot: null, hitId: null, hitAt: null, wallAt: along(wall) };
  const traveled = shot.traveled + stepLength;
  if (traveled >= flight.range) return { shot: null, hitId: null, hitAt: null };
  return { shot: { ...shot, position: along(stepLength), traveled }, hitId: null, hitAt: null };
}

const SLASH_FLIGHT: Flight = { speed: SLASH_SPEED, range: SLASH_RANGE, radius: SLASH_RADIUS };

/**
 * Flies the crescent for `dt` seconds. It stops at the first target or obstacle on its way (`hitId` is
 * the target hit and `hitAt` where it touched it, if any) or after SLASH_RANGE metres; then `slash` is null.
 */
export function stepSlash(
  slash: SlashState,
  dt: number,
  targets: readonly Target[],
  obstacleDistance: ObstacleDistance,
): { slash: SlashState | null; hitId: number | null; hitAt: Vec3 | null } {
  const { shot, hitId, hitAt } = flyStraight(slash, SLASH_FLIGHT, dt, targets, obstacleDistance);
  return { slash: shot, hitId, hitAt };
}

/** Closer than this (flat), there is no useful direction from one body to the other. */
const MIN_AWAY_LENGTH = 0.05;

/** The flat direction from `from` to `to`; `fallback` when there is no `to` or it stands right on `from`. */
export function flatAwayFrom(from: Vec3, to: Vec3 | undefined, fallback: Vec2): Vec2 {
  if (!to) return fallback;
  const d = { x: to.x - from.x, z: to.z - from.z };
  const length = Math.hypot(d.x, d.z);
  return length < MIN_AWAY_LENGTH ? fallback : { x: d.x / length, z: d.z / length };
}
