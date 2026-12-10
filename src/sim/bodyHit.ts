/**
 * Spec 007c v6 behaviour 5 and reading 14: the body hit during the feet beam, as plain logic. Spirit Warrior flying
 * head-first into an Enemy in front of it hits it once per press. Combat deals the damage, the throw and the stun.
 */
import { flatAwayFrom, type Target } from "./attacks";
import { BODY_HEIGHT, CHARACTER_RADIUS } from "./config";
import type { Vec2 } from "./movement";
import type { Vec3 } from "./simulation";
import { BODY_HIT_CONE_DEGREES, BODY_HIT_DAMAGE, BODY_HIT_DISTANCE, BODY_HIT_REACH } from "./spiritConfig";

const COS_CONE = Math.cos((BODY_HIT_CONE_DEGREES * Math.PI) / 180);
/** Below this flat length a direction counts as straight up or down. */
const FLAT_EPSILON = 1e-6;

/** Whether Spirit Warrior (centre `position`, flying along the unit `direction`) meets `target` head-on. */
export function meetsHeadOn(position: Vec3, direction: Vec3, target: Target): boolean {
  const d = { x: target.position.x - position.x, y: target.position.y - position.y, z: target.position.z - position.z };
  const flatGap = Math.hypot(d.x, d.z) - CHARACTER_RADIUS - target.radius;
  const verticalGap = Math.abs(d.y) - BODY_HEIGHT / 2 - target.halfHeight;
  if (flatGap > BODY_HIT_REACH || verticalGap > BODY_HIT_REACH) return false;
  const length = Math.hypot(d.x, d.y, d.z);
  if (length < FLAT_EPSILON) return false;
  return (d.x * direction.x + d.y * direction.y + d.z * direction.z) / length >= COS_CONE;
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

/** One body hit for Combat to deal: the damage, then a throw this way and this far. */
export interface BodyHitBlow {
  readonly id: number;
  readonly damage: number;
  readonly away: Vec2;
  readonly distance: number;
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
      .map((t) => ({ id: t.id, damage: BODY_HIT_DAMAGE, away: bodyHitThrow(position, direction, t), distance: BODY_HIT_DISTANCE }));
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
