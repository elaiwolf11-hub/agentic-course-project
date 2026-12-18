/**
 * Spec 007c v6 behaviour 5, as changed by spec 007d v2: the body hit during the feet beam, as plain logic. Spirit
 * Warrior's body touching an Enemy's body while flying toward it hits it once per press. The throw follows the line
 * between the two bodies, like one ball striking another, and the damage and throw scale with the flight's speed.
 * Combat deals the damage, the throw and the stun.
 */
import { BODY_HEIGHT, CHARACTER_RADIUS } from "./config";
import type { Target } from "./attacks";
import { KNOCK_LIFT } from "./enemies/knock";
import type { Vec2 } from "./movement";
import type { Vec3 } from "./simulation";
import { getMoveStats } from "./spiritConfig";

/** Spec 007c v6 and 007d: whom this press has body-hit, and who is to be stunned once it lands from the throw. */
export interface BodyHitsState {
  readonly hitThisPress: ReadonlySet<number>;
  readonly stunOnLanding: ReadonlySet<number>;
  /** Ruling D13: each body-hit-stunned Enemy's position at the last look, to see whether it still moves. */
  readonly settling: ReadonlyMap<number, Vec3>;
}

/** Spec 013: no body hits yet; Run over starts them afresh. */
export function initialBodyHits(): BodyHitsState {
  return { hitThisPress: new Set(), stunOnLanding: new Set(), settling: new Map() };
}

/** Below this length a direction counts as having no part on that axis. */
const FLAT_EPSILON = 1e-6;
/** Half the straight middle of Spirit Warrior's upright body (its capsule's segment). */
const OWN_HALF_SEGMENT = BODY_HEIGHT / 2 - CHARACTER_RADIUS;
/** Ruling D13: a stunned Enemy that moves less than this in a step (metres) counts as stopped. */
const STOPPED_EPSILON = 1e-3;

function distance(a: Vec3, b: Vec3): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

/** 007d reading 5: the shortest gap between the two upright bodies' surfaces (capsules), in metres. */
function surfaceGap(position: Vec3, target: Target): number {
  const flat = Math.hypot(target.position.x - position.x, target.position.z - position.z);
  const targetHalfSegment = Math.max(0, target.halfHeight - target.radius);
  const up = Math.max(0, Math.abs(target.position.y - position.y) - OWN_HALF_SEGMENT - targetHalfSegment);
  return Math.hypot(flat, up) - CHARACTER_RADIUS - target.radius;
}

/** 007d reading 1: the unit line from Spirit Warrior's body centre to the Enemy's (null when they coincide). */
function lineBetween(position: Vec3, target: Target): Vec3 | null {
  const d = { x: target.position.x - position.x, y: target.position.y - position.y, z: target.position.z - position.z };
  const length = Math.hypot(d.x, d.y, d.z);
  return length > FLAT_EPSILON ? { x: d.x / length, y: d.y / length, z: d.z / length } : null;
}

/** 007d reading 2: how square the hit is, the cosine between the flight and the line between the bodies (0 if away). */
function squareness(direction: Vec3, line: Vec3): number {
  return Math.max(0, direction.x * line.x + direction.y * line.y + direction.z * line.z);
}

/**
 * 007d behaviour 2: whether Spirit Warrior (centre `position`, flying along the unit `direction`) hits `target`: the
 * bodies touch (their surfaces within the reach) and the flight heads toward it, even only glancingly.
 */
export function meetsHeadOn(position: Vec3, direction: Vec3, target: Target): boolean {
  if (surfaceGap(position, target) > getMoveStats("bodyHit").reach) return false;
  const line = lineBetween(position, target);
  return line !== null && squareness(direction, line) > 0;
}

/** The Enemies met head-on this step that this press has not hit yet. */
export function bodyHitIds(position: Vec3, direction: Vec3, targets: readonly Target[], hit: ReadonlySet<number>): number[] {
  return targets.filter((t) => !hit.has(t.id) && meetsHeadOn(position, direction, t)).map((t) => t.id);
}

/** Where a body hit throws the Enemy: a flat heading, how far it slides to a stop, and its upward start (m/s). */
export interface BodyHitThrow {
  readonly away: Vec2;
  readonly distance: number;
  readonly lift: number;
}

/**
 * 007d behaviour 1 and readings 1-4, 7: the throw along the line between the bodies, scaled by how square the hit is
 * and by the flight's `speed`. The flat part of the line sets the heading and the slide; its upward part adds to the
 * usual hop, and a downward part takes the hop away (driven into the ground).
 */
export function bodyHitThrow(position: Vec3, direction: Vec3, target: Target, speed: number): BodyHitThrow {
  const stats = getMoveStats("bodyHit");
  const line = lineBetween(position, target) ?? direction;
  const strength = squareness(direction, line) * (speed / stats.referenceSpeed);
  const flat = Math.hypot(line.x, line.z);
  const away = flat > FLAT_EPSILON ? { x: line.x / flat, z: line.z / flat } : { x: 0, z: 0 };
  const distance = flat > FLAT_EPSILON ? stats.distance * strength * flat : 0;
  const lift = Math.max(0, KNOCK_LIFT + line.y * strength * stats.upThrow);
  return { away, distance, lift };
}

/** 007d reading 8: the damage at this flight `speed`, scaled from the reference, whole HP, at least 1. */
export function bodyHitDamage(speed: number): number {
  const stats = getMoveStats("bodyHit");
  return Math.max(1, Math.round(stats.damage * (speed / stats.referenceSpeed)));
}

function midpoint(a: Vec3, b: Vec3): Vec3 {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 };
}

/** One body hit for Combat to deal: the damage, then a throw this way and this far. */
export interface BodyHitBlow {
  readonly id: number;
  readonly damage: number;
  readonly away: Vec2;
  readonly distance: number;
  /** 007d: the Enemy's upward start (m/s) for this throw. */
  readonly lift: number;
  /** v8 (N2 C): where the two bodies met, halfway between their centres, for the flash. */
  readonly at: Vec3;
}

/**
 * Spec 012: whom this press has body-hit, and who is to be stunned once it lands from the throw, live in the fighter's
 * record (BodyHitsState). Each step below gives back a new state and leaves the old one as it was.
 */

/** The blows for every Enemy met head-on this step that this press has not hit yet, at the flight's `speed`. */
export function hitBodies(
  state: BodyHitsState,
  position: Vec3,
  direction: Vec3,
  speed: number,
  targets: readonly Target[],
): { state: BodyHitsState; blows: BodyHitBlow[] } {
  const ids = bodyHitIds(position, direction, targets, state.hitThisPress);
  const next: BodyHitsState = {
    ...state,
    hitThisPress: new Set([...state.hitThisPress, ...ids]),
    stunOnLanding: new Set([...state.stunOnLanding, ...ids]),
  };
  const blows = targets
    .filter((t) => ids.includes(t.id))
    .map((t) => ({ id: t.id, damage: bodyHitDamage(speed), ...bodyHitThrow(position, direction, t, speed), at: midpoint(position, t.position) }));
  return { state: next, blows };
}

/** The Enemies that have landed from a body-hit throw since the last call: stun them now. */
export function landedBodies(
  state: BodyHitsState,
  isKnocked: (id: number) => boolean,
  targets: readonly Target[],
): { state: BodyHitsState; landed: number[] } {
  const landed = [...state.stunOnLanding].filter((id) => !isKnocked(id));
  const stunOnLanding = new Set([...state.stunOnLanding].filter((id) => !landed.includes(id)));
  const settling = targets.filter((t) => landed.includes(t.id)).map((t): [number, Vec3] => [t.id, t.position]);
  return { state: { ...state, stunOnLanding, settling: new Map([...state.settling, ...settling]) }, landed };
}

/**
 * Spec 007d ruling D13 (verify 1, C7-STUN): the stun counts from where the Enemy really stops. The Enemies stunned
 * by a body hit that moved since the last call (Spirit Warrior, still flying, shoves one): restart their stun.
 */
export function stillMovingBodies(
  state: BodyHitsState,
  targets: readonly Target[],
  isStunned: (id: number) => boolean,
): { state: BodyHitsState; moving: number[] } {
  const stunned = targets.filter((t) => state.settling.has(t.id) && isStunned(t.id));
  const moving = stunned.filter((t) => distance(t.position, state.settling.get(t.id)!) > STOPPED_EPSILON).map((t) => t.id);
  return { state: { ...state, settling: new Map(stunned.map((t): [number, Vec3] => [t.id, t.position])) }, moving };
}

/** The beam stopped: a new press can hit every Enemy again. */
export function endPress(state: BodyHitsState): BodyHitsState {
  return { ...state, hitThisPress: new Set() };
}
