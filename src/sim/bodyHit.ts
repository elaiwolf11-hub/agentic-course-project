/**
 * Spec 007c v6 behaviour 5 and reading 14: the body hit during the feet beam, as plain logic. Spirit Warrior flying
 * head-first into an Enemy in front of it hits it once per press. Combat deals the damage, the throw and the stun.
 */
import { flatAwayFrom, type Target } from "./attacks";
import { BODY_HEIGHT, CHARACTER_RADIUS } from "./config";
import type { Vec2 } from "./movement";
import type { Vec3 } from "./simulation";
import { BODY_HIT_DAMAGE, BODY_HIT_DISTANCE, BODY_HIT_REACH } from "./spiritConfig";

/** Below this length a direction counts as having no part on that axis. */
const FLAT_EPSILON = 1e-6;

/** The range of t >= 0 where a + t * v stays within `half` of 0 on one axis (null when never). */
function axisRange(a: number, v: number, half: number): [number, number] | null {
  if (Math.abs(v) < FLAT_EPSILON) return Math.abs(a) <= half ? [0, Infinity] : null;
  const t1 = (-half - a) / v;
  const t2 = (half - a) / v;
  return [Math.min(t1, t2), Math.max(t1, t2)];
}

/** The range of t where the flat point q + t * v is within `radius` of 0 (null when never). */
function flatRange(q: { x: number; z: number }, v: { x: number; z: number }, radius: number): [number, number] | null {
  const a = v.x * v.x + v.z * v.z;
  const c = q.x * q.x + q.z * q.z - radius * radius;
  if (a < FLAT_EPSILON) return c <= 0 ? [0, Infinity] : null;
  const b = 2 * (q.x * v.x + q.z * v.z);
  const disc = b * b - 4 * a * c;
  if (disc < 0) return null;
  const root = Math.sqrt(disc);
  return [(-b - root) / (2 * a), (-b + root) / (2 * a)];
}

/**
 * v8 (the user's N3 A): Spirit Warrior's body, continued straight along `direction` (in 3D), would run into the
 * Enemy's body: the two upright bodies overlap for some stretch ahead, not just graze at one point.
 */
function runsInto(position: Vec3, direction: Vec3, target: Target): boolean {
  const q = { x: position.x - target.position.x, z: position.z - target.position.z };
  const flat = flatRange(q, { x: direction.x, z: direction.z }, CHARACTER_RADIUS + target.radius);
  const up = axisRange(position.y - target.position.y, direction.y, BODY_HEIGHT / 2 + target.halfHeight);
  if (!flat || !up) return false;
  return Math.min(flat[1], up[1]) > Math.max(flat[0], up[0], 0);
}

/**
 * Whether Spirit Warrior (centre `position`, flying along the unit `direction`) meets `target` head-on: their bodies
 * are within the reach (W17) and the flight, heading toward it, would run into it (v8, replacing the 45 degrees).
 */
export function meetsHeadOn(position: Vec3, direction: Vec3, target: Target): boolean {
  const d = { x: target.position.x - position.x, y: target.position.y - position.y, z: target.position.z - position.z };
  const flatGap = Math.hypot(d.x, d.z) - CHARACTER_RADIUS - target.radius;
  const verticalGap = Math.abs(d.y) - BODY_HEIGHT / 2 - target.halfHeight;
  if (flatGap > BODY_HIT_REACH || verticalGap > BODY_HIT_REACH) return false;
  const toward = d.x * direction.x + d.y * direction.y + d.z * direction.z > 0;
  return toward && runsInto(position, direction, target);
}

/** The Enemies met head-on this step that this press has not hit yet. */
export function bodyHitIds(position: Vec3, direction: Vec3, targets: readonly Target[], hit: ReadonlySet<number>): number[] {
  return targets.filter((t) => !hit.has(t.id) && meetsHeadOn(position, direction, t)).map((t) => t.id);
}

/** Reading 14: the throw goes along the flight's direction on the ground; straight up or down, away from the body. */
export function bodyHitThrow(position: Vec3, direction: Vec3, target: Target): Vec2 {
  const flat = Math.hypot(direction.x, direction.z);
  if (flat > FLAT_EPSILON) return { x: direction.x / flat, z: direction.z / flat };
  return flatAwayFrom(position, target.position, { x: 0, z: -1 });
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
  /** v8 (N2 C): where the two bodies met, halfway between their centres, for the flash. */
  readonly at: Vec3;
}

/** Whom this press has body-hit, and who is to be stunned once it lands from the throw. */
export class BodyHits {
  private hitThisPress: ReadonlySet<number> = new Set();
  private stunOnLanding: ReadonlySet<number> = new Set();

  /** The blows for every Enemy met head-on this step that this press has not hit yet. */
  hit(position: Vec3, direction: Vec3, targets: readonly Target[]): BodyHitBlow[] {
    const ids = bodyHitIds(position, direction, targets, this.hitThisPress);
    this.hitThisPress = new Set([...this.hitThisPress, ...ids]);
    this.stunOnLanding = new Set([...this.stunOnLanding, ...ids]);
    return targets
      .filter((t) => ids.includes(t.id))
      .map((t) => ({
        id: t.id,
        damage: BODY_HIT_DAMAGE,
        away: bodyHitThrow(position, direction, t),
        distance: BODY_HIT_DISTANCE,
        at: midpoint(position, t.position),
      }));
  }

  /** The Enemies that have landed from a body-hit throw since the last call: stun them now. */
  landed(isKnocked: (id: number) => boolean): number[] {
    const landed = [...this.stunOnLanding].filter((id) => !isKnocked(id));
    this.stunOnLanding = new Set([...this.stunOnLanding].filter((id) => !landed.includes(id)));
    return landed;
  }

  /** The beam stopped: a new press can hit every Enemy again. */
  endPress(): void {
    this.hitThisPress = new Set();
  }

  reset(): void {
    this.hitThisPress = new Set();
    this.stunOnLanding = new Set();
  }
}
