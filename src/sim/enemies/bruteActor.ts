/** Spec 004: one Brute on the Stage: its brain, its body and its HP together. */
import { KNOCK_LIFT } from "./knock";
import { BODY_HEIGHT, GRAVITY } from "../config";
import { KNOCKBACK_LIFT, KNOCKBACK_SPEED } from "../combatConfig";
import type { Target, Vec3 } from "../attacks";
import type { Vec2 } from "../movement";
import type { CharacterState, Simulation } from "../simulation";
import { initialBrain, inStrikeReach, stepBrain, type BrainState } from "./brain";
import { BruteBody } from "./bruteBody";
import { BRUTE, BRUTE_TUNING } from "./bruteTuning";
import { leapWindowOk, solveLeap } from "./leap";
import { isStunned, restartStun, tickStun } from "./stun";

/** What the F3 panel and the player see the Brute doing ("leaping": the crouch, the flight and the pin). */
export type BruteStateLabel = "chasing" | "winding up" | "jumping" | "leaving" | "leaping" | "noticing" | "held";

export interface BruteStepResult {
  /** The wind-up ended and the strike landed this step. */
  readonly struck: boolean;
  /** The Character was still in reach when the strike landed. */
  readonly strikeHit: boolean;
  /** Where it came down from its own jump or leap this step, or null. */
  readonly landedAt: Vec3 | null;
  /** Its leap came down on the Character this step (spec 005 item 9). */
  readonly landedOnCharacter: boolean;
  /** Its leap touched the side of a standing Character this step (spec 005 v1.4). */
  readonly sideHit: boolean;
  /** The reach-up punch went off this step, and whether the Character was still on its head (spec 005 item 11). */
  readonly reachedUp: boolean;
  readonly reachUpHit: boolean;
}

/** How far down to look for the ground or box top under a Character in the air, in metres. */
const SURFACE_PROBE = 200;
const DOWN = { x: 0, y: -1, z: 0 } as const;
/** Spec 005 v1.6 item 7: how an airborne Character's landing spot is worked out (time step and limit, seconds). */
const PREDICT_STEP = 1 / 30;
const PREDICT_MAX_TIME = 3;

/** The landing shockwave only reaches a Character standing about level with the Brute's feet. */
const SHOCKWAVE_HEIGHT = 1.5;
/** Spec 007a: a pushed Brute's step: it does nothing of its own. */
const STAND_STILL = { move: { x: 0, z: 0 }, jump: false } as const;
const KNOCKED_STEP: BruteStepResult = {
  struck: false,
  strikeHit: false,
  landedAt: null,
  landedOnCharacter: false,
  sideHit: false,
  reachedUp: false,
  reachUpHit: false,
};

/** The id attacks use for the Brute (one Brute at a time). */
export const BRUTE_TARGET_ID = 1;

/** A Character within the shockwave radius of where the Brute landed, about level with it, is hit. */
export function shockwaveHits(landing: Vec3, player: Vec3): boolean {
  const horizontal = Math.hypot(player.x - landing.x, player.z - landing.z);
  const feetGap = Math.abs(player.y - BODY_HEIGHT / 2 - (landing.y - BRUTE.height / 2));
  return horizontal <= BRUTE_TUNING.shockwaveRadius && feetGap <= SHOCKWAVE_HEIGHT;
}

/** How far a straight line goes from `from` along a unit direction before it hits the Stage (Simulation.freeDistance). */
export type FreeDistance = (from: Vec3, direction: Vec3, maxDistance: number) => number;

/** The shockwave line starts this far above where the Brute's feet landed (spec 005 item 13). */
const SHOCKWAVE_LINE_LIFT = 1;
/** A hit this much short of the Character's waist counts as something in the way, in metres. */
const LINE_SLACK = 1e-3;

/**
 * Spec 005 item 13: a box or platform on the straight line from 1 m above the landing feet spot to the Character's
 * waist (its centre) stops the shockwave. Only what the line crosses counts, so a low step under it does not.
 */
export function shockwaveBlocked(landing: Vec3, player: Vec3, freeDistance: FreeDistance): boolean {
  const from = { x: landing.x, y: landing.y - BRUTE.height / 2 + SHOCKWAVE_LINE_LIFT, z: landing.z };
  const d = { x: player.x - from.x, y: player.y - from.y, z: player.z - from.z };
  const length = Math.hypot(d.x, d.y, d.z);
  if (length <= LINE_SLACK) return false;
  const direction = { x: d.x / length, y: d.y / length, z: d.z / length };
  return freeDistance(from, direction, length) < length - LINE_SLACK;
}

/** Flat unit direction from `from` to `to`, or `fallback` when they are (about) on the same spot. */
function awayFlat(from: Vec3, to: Vec3, fallback: Vec2): Vec2 {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const length = Math.hypot(dx, dz);
  return length > 1e-6 ? { x: dx / length, z: dz / length } : fallback;
}

/** The push a shockwave gives the Character: away from where the Brute landed, and up. */
export function shockwavePush(landing: Vec3, player: Vec3): Vec3 {
  const away = awayFlat(landing, player, { x: 0, z: 1 });
  return { x: away.x * KNOCKBACK_SPEED, y: KNOCKBACK_LIFT, z: away.z * KNOCKBACK_SPEED };
}

/**
 * Spec 005 item 9: the push that ends a pin. The Brute is right over the Character, so "away from the landing" has
 * no direction: the Character is thrown on the way the Brute was leaping, with the shockwave's speed and lift.
 */
export function pinPush(facing: Vec2): Vec3 {
  return { x: facing.x * KNOCKBACK_SPEED, y: KNOCKBACK_LIFT, z: facing.z * KNOCKBACK_SPEED };
}

/**
 * Spec 005 item 14: the push a strike (or the reach-up punch) gives the Character: about 8 m, with more lift
 * than the shockwave. Away from the Brute's centre, flat; right on the centre, the way the Brute faces.
 */
export function strikePush(brute: Vec3, player: Vec3, facing: Vec2): Vec3 {
  const away = awayFlat(brute, player, facing);
  const { punchKnockbackSpeed: speed, punchKnockbackLift: lift } = BRUTE_TUNING;
  return { x: away.x * speed, y: lift, z: away.z * speed };
}

/** Spec 005 v1.2 item 14: the reach-up punch's push: the strike's direction and lift, thrown about 12 m. */
export function reachUpPush(brute: Vec3, player: Vec3, facing: Vec2): Vec3 {
  const away = awayFlat(brute, player, facing);
  const { reachUpKnockbackSpeed: speed, punchKnockbackLift: lift } = BRUTE_TUNING;
  return { x: away.x * speed, y: lift, z: away.z * speed };
}

export class BruteActor {
  private brain: BrainState = initialBrain();
  private hpNow = BRUTE.maxHp;
  /** The way it last walked or turned to (flat unit vector): where a push goes when the Character is right on its centre. */
  private facingNow: Vec2 = { x: 0, z: -1 };
  /** It sits on the pinned Character (spec 005 item 9); Combat holds it still meanwhile. */
  private pinningNow = false;
  /** Spec 007a-2: seconds of stun left (0 when not stunned). */
  private stunLeft = 0;
  /** Spec 007a-4: held by the debug hook: it does nothing of its own, but blows and pushes still move it. */
  private heldNow = false;
  private readonly body: BruteBody;

  /** `feetHeight`: where its feet start (default the ground; the debug hooks put it on a box top). */
  constructor(
    private readonly sim: Simulation,
    readonly spawnPoint: Vec2,
    feetHeight = 0,
  ) {
    this.body = new BruteBody(sim, spawnPoint, feetHeight);
  }

  get held(): boolean {
    return this.heldNow;
  }

  /**
   * Spec 007a-4 behaviour 3: held, it stays where it is and starts nothing (a wind-up, crouch or leap under way ends,
   * and in the air it falls straight down); let go, it chases again.
   */
  hold(on: boolean): void {
    this.heldNow = on;
    if (!on) return;
    this.body.stopOwnMove();
    this.brain = { ...initialBrain(), leapCooldown: this.brain.leapCooldown };
  }

  get hp(): number {
    return this.hpNow;
  }

  get position(): Vec3 {
    return this.body.position;
  }

  /** What the F3 panel shows. Held (spec 007a-4), it follows no plan, so it shows held. */
  get state(): BruteStateLabel {
    if (this.heldNow) return "held";
    if (this.brain.mode === "windingUp") return "winding up";
    if (this.brain.mode === "reachingUp") return "noticing";
    if (this.pinningNow || this.brain.mode === "crouching" || this.brain.mode === "leaping") return "leaping";
    if (!this.body.grounded) return "jumping";
    return this.brain.mode === "leaving" ? "leaving" : "chasing";
  }

  /** How far the visible wind-up has gone, 0 to 1 (0 when not winding up). */
  get windUp(): number {
    const winding = this.brain.mode === "windingUp" || this.brain.mode === "reachingUp";
    return winding ? 1 - this.brain.timer / BRUTE_TUNING.windUp : 0;
  }

  /** Feet height above the ground plane, in metres. */
  get feetHeight(): number {
    return this.body.position.y - BRUTE.height / 2;
  }

  setPinning(on: boolean): void {
    this.pinningNow = on;
  }

  /**
   * Spec 005 item 7 (v1.6): where a leap at this Character would aim: its feet spot when it stands; when it is in
   * the air, where it would come down as things stand now (its present speed and gravity, no later key presses).
   */
  leapSpot(player: CharacterState): Vec3 {
    if (player.grounded) return this.surfaceUnder(player.position);
    let p = player.position;
    let vy = player.velocity.y;
    for (let t = 0; t < PREDICT_MAX_TIME; t += PREDICT_STEP) {
      p = { x: p.x + player.velocity.x * PREDICT_STEP, y: p.y + vy * PREDICT_STEP, z: p.z + player.velocity.z * PREDICT_STEP };
      vy -= GRAVITY * PREDICT_STEP;
      if (vy > 0) continue;
      const below = this.sim.freeDistance(p, DOWN, SURFACE_PROBE);
      if (below <= BODY_HEIGHT / 2) return { x: p.x, y: p.y - below, z: p.z };
    }
    return this.surfaceUnder(p);
  }

  /** The ground or box top under a Character centred at `p`. */
  private surfaceUnder(p: Vec3): Vec3 {
    const below = this.sim.freeDistance(p, DOWN, SURFACE_PROBE);
    return { x: p.x, y: below < SURFACE_PROBE ? p.y - below : p.y - BODY_HEIGHT / 2, z: p.z };
  }

  get facing(): Vec2 {
    return this.facingNow;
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

  /** Spec 007a reading 5: pushed by the knock-away; it cannot move on its own, strike or leap meanwhile. */
  get knocked(): boolean {
    return this.body.knocked;
  }

  /**
   * Spec 007a criteria 3 and 4: the knock-away pushes it `distance` m along `direction` (flat unit vector, away from
   * the Character). A wind-up, crouch or leap is cancelled; when the push is over it chases again. HP is untouched.
   */
  knock(direction: Vec2, distance: number, lift = KNOCK_LIFT): void {
    this.body.knock(direction, distance, lift);
    this.brain = { ...initialBrain(), leapCooldown: this.brain.leapCooldown };
    this.stunLeft = 0;
  }

  /** Spec 007a-2: stunned by a Spirit Warrior blow; it does nothing of its own meanwhile. */
  get stunned(): boolean {
    return isStunned(this.stunLeft);
  }

  /**
   * Spec 007a-2 criteria 1 and 2: a blow stuns it for `seconds` (a new blow restarts the time). A wind-up, crouch or
   * leap is cancelled; in the air it falls straight down. While pushed by a knock the stun is ignored (builder's call).
   */
  stun(seconds: number): void {
    if (this.body.knocked) return;
    this.stunLeft = restartStun(this.stunLeft, seconds);
    this.body.stopOwnMove();
    this.brain = { ...initialBrain(), leapCooldown: this.brain.leapCooldown };
  }

  step(player: CharacterState, dt: number): BruteStepResult {
    if (this.body.knocked) return this.stepKnocked(dt);
    if (this.stunned) {
      this.stunLeft = tickStun(this.stunLeft, dt);
      return this.stepKnocked(dt);
    }
    if (this.heldNow) return this.stepKnocked(dt);
    const perception = {
      self: this.body.position,
      grounded: this.body.grounded,
      blocked: this.body.blocked,
      player: player.position,
      playerGrounded: player.grounded,
      spawnPoint: this.spawnPoint,
      leapTarget: this.leapTarget(player, dt),
      playerOnHead: this.body.carriesCharacter,
      offRim: this.body.offRim,
    };
    const { brain, intent } = stepBrain(this.brain, perception, dt);
    this.brain = brain;
    this.facingNow = awayFlat(this.body.position, player.position, this.facingNow);
    const leap = intent.leap ? solveLeap(this.feet(), intent.leap, dt).velocity : null;
    const { landed, landedOnCharacter, sideHit = false } = this.body.step({ move: intent.move, jump: intent.jump, leap }, dt);
    return {
      struck: intent.strike,
      strikeHit: intent.strike && inStrikeReach(this.body.position, player.position),
      landedAt: landed ? this.body.position : null,
      landedOnCharacter,
      sideHit,
      reachedUp: intent.reachUp,
      reachUpHit: intent.reachUp && this.body.carriesCharacter,
    };
  }

  /** Pushed or stunned: no decisions (the leap cooldown still runs), only a push or gravity moves it, nothing hurts. */
  private stepKnocked(dt: number): BruteStepResult {
    this.brain = { ...this.brain, leapCooldown: Math.max(0, this.brain.leapCooldown - dt) };
    this.body.step(STAND_STILL, dt);
    return KNOCKED_STEP;
  }

  private feet(): Vec3 {
    const p = this.body.position;
    return { x: p.x, y: p.y - BRUTE.height / 2, z: p.z };
  }

  /** The leap spot when a leap could start now and its arc is clear (spec 005 item 6), else null. */
  private leapTarget(player: CharacterState, dt: number): Vec3 | null {
    const mode = this.brain.mode;
    if (mode !== "chasing" && mode !== "crouching") return null;
    if (this.brain.leapCooldown > 0 || !this.body.grounded) return null;
    const spot = this.leapSpot(player);
    const from = this.feet();
    if (!leapWindowOk(from, spot)) return null;
    const { path } = solveLeap(from, spot, dt);
    return this.body.leapPathClear(path, spot.y) ? spot : null;
  }

  dispose(): void {
    this.body.dispose();
  }
}
