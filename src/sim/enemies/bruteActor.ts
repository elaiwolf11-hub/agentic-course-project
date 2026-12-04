/** Spec 004: one Brute on the Stage: its brain, its body and its HP together. */
import { BODY_HEIGHT } from "../config";
import { KNOCKBACK_LIFT, KNOCKBACK_SPEED } from "../combatConfig";
import type { Target, Vec3 } from "../attacks";
import type { Vec2 } from "../movement";
import type { CharacterState, Simulation } from "../simulation";
import { initialBrain, inStrikeReach, stepBrain, type BrainState } from "./brain";
import { BruteBody } from "./bruteBody";
import { BRUTE, BRUTE_TUNING } from "./bruteTuning";

/** What the F3 panel and the player see the Brute doing. */
export type BruteStateLabel = "chasing" | "winding up" | "jumping" | "leaving";

export interface BruteStepResult {
  /** The wind-up ended and the strike landed this step. */
  readonly struck: boolean;
  /** The Character was still in reach when the strike landed. */
  readonly strikeHit: boolean;
  /** Where it came down from its own jump this step, or null. */
  readonly landedAt: Vec3 | null;
}

/** The landing shockwave only reaches a Character standing about level with the Brute's feet. */
const SHOCKWAVE_HEIGHT = 1.5;
/** The id attacks use for the Brute (one Brute at a time). */
export const BRUTE_TARGET_ID = 1;

/** A Character within the shockwave radius of where the Brute landed, about level with it, is hit. */
export function shockwaveHits(landing: Vec3, player: Vec3): boolean {
  const horizontal = Math.hypot(player.x - landing.x, player.z - landing.z);
  const feetGap = Math.abs(player.y - BODY_HEIGHT / 2 - (landing.y - BRUTE.height / 2));
  return horizontal <= BRUTE_TUNING.shockwaveRadius && feetGap <= SHOCKWAVE_HEIGHT;
}

/** The push a shockwave gives the Character: away from where the Brute landed, and up. */
export function shockwavePush(landing: Vec3, player: Vec3): Vec3 {
  const dx = player.x - landing.x;
  const dz = player.z - landing.z;
  const length = Math.hypot(dx, dz);
  const away = length > 1e-6 ? { x: dx / length, z: dz / length } : { x: 0, z: 1 };
  return { x: away.x * KNOCKBACK_SPEED, y: KNOCKBACK_LIFT, z: away.z * KNOCKBACK_SPEED };
}

export class BruteActor {
  private brain: BrainState = initialBrain();
  private hpNow = BRUTE.maxHp;
  private readonly body: BruteBody;

  constructor(
    sim: Simulation,
    readonly spawnPoint: Vec2,
  ) {
    this.body = new BruteBody(sim, spawnPoint);
  }

  get hp(): number {
    return this.hpNow;
  }

  get position(): Vec3 {
    return this.body.position;
  }

  get state(): BruteStateLabel {
    if (this.brain.mode === "windingUp") return "winding up";
    if (!this.body.grounded) return "jumping";
    return this.brain.mode === "leaving" ? "leaving" : "chasing";
  }

  /** How far the visible wind-up has gone, 0 to 1 (0 when not winding up). */
  get windUp(): number {
    return this.brain.mode === "windingUp" ? 1 - this.brain.timer / BRUTE_TUNING.windUp : 0;
  }

  get target(): Target {
    return { id: BRUTE_TARGET_ID, position: this.position, radius: BRUTE.radius, halfHeight: BRUTE.height / 2 };
  }

  /** Takes damage; HP never goes below 0. */
  takeDamage(amount: number): void {
    this.hpNow = Math.max(0, this.hpNow - amount);
  }

  get defeated(): boolean {
    return this.hpNow <= 0;
  }

  step(player: CharacterState, dt: number): BruteStepResult {
    const perception = {
      self: this.body.position,
      grounded: this.body.grounded,
      blocked: this.body.blocked,
      player: player.position,
      playerGrounded: player.grounded,
      spawnPoint: this.spawnPoint,
    };
    const { brain, intent } = stepBrain(this.brain, perception, dt);
    this.brain = brain;
    const { landed } = this.body.step({ move: intent.move, jump: intent.jump }, dt);
    return {
      struck: intent.strike,
      strikeHit: intent.strike && inStrikeReach(this.body.position, player.position),
      landedAt: landed ? this.body.position : null,
    };
  }

  dispose(): void {
    this.body.dispose();
  }
}
