/** Spec 004: what the Brute decides each step, as plain logic with no physics. */
import { BODY_HEIGHT, CHARACTER_RADIUS } from "../config";
import type { Vec2 } from "../movement";
import type { Vec3 } from "../attacks";
import { BRUTE, BRUTE_TUNING } from "./bruteTuning";
import { leapWindowOk } from "./leap";

export type BruteMode = "chasing" | "windingUp" | "recovering" | "leaving" | "crouching" | "leaping" | "reachingUp";

export interface BrainState {
  readonly mode: BruteMode;
  /** Seconds left in the wind-up or the recovery. */
  readonly timer: number;
  /** Seconds it has been unable to reach the Character. */
  readonly unreachable: number;
  /** Where the Character was when it gave up, and whether it was above the Brute then. Null unless leaving. */
  readonly gaveUpAt: GiveUpSpot | null;
  /** Seconds it has been blocked on its way home; after giveUpAfter it stops jumping and stands (spec 005 item 15). */
  readonly homeBlocked: number;
  /** Seconds until it can leap again (spec 005: 8 s from take-off; kept through every change of mode). */
  readonly leapCooldown: number;
  /** Seconds the Character has stood on its head (spec 005 item 11; kept through every change of mode). */
  readonly onHead: number;
}

export interface GiveUpSpot {
  readonly x: number;
  readonly z: number;
  readonly wasAbove: boolean;
}

/** What the Brute knows this step. Positions are body centres. */
export interface Perception {
  readonly self: Vec3;
  readonly grounded: boolean;
  /** Its straight-line move was blocked last step (it walked into something). */
  readonly blocked: boolean;
  readonly player: Vec3;
  readonly playerGrounded: boolean;
  readonly spawnPoint: Vec2;
  /**
   * Spec 005: the feet spot it would leap to (where the Character stands, or the surface under it), only when the
   * arc there is clear. Null or absent: no clear arc.
   */
  readonly leapTarget?: Vec3 | null;
  /** Spec 005 items 10 to 12: the Character stands on its head. */
  readonly playerOnHead?: boolean;
  /** Spec 005 v1.11: it hangs on the rim of a box; the flat unit way off it. Null or absent: it does not. */
  readonly offRim?: Vec2 | null;
}

export interface Intent {
  /** Unit direction to walk in, or zero to stand still. */
  readonly move: Vec2;
  readonly jump: boolean;
  /** The wind-up ended this step: the strike lands now (it hurts only if the Character is still in reach). */
  readonly strike: boolean;
  /** Take off now toward this feet spot (spec 005), or null. */
  readonly leap: Vec3 | null;
  /** The reach-up wind-up ended this step: the punch goes straight up now (spec 005 item 11). */
  readonly reachUp: boolean;
}

/** Feet higher than this above the Brute's feet count as "above it". */
const ABOVE_MARGIN = 1;
/** It jumps at a Character above it once this close, in metres. */
const JUMP_AT_DISTANCE = 4;
/** While trying to reach a Character above it, it counts as unable to reach it within this distance. */
const TRYING_DISTANCE = 6;
/** Close enough to its spawn spot to stop walking, in metres. */
const HOME_RADIUS = 1;
/** After giving up, it comes again if the Character moves this far from where it was, in metres. */
const REENGAGE_DISTANCE = 3;
const TIMER_EPSILON = 1e-9;

const STAND_STILL: Vec2 = { x: 0, z: 0 };
const IDLE: Intent = { move: STAND_STILL, jump: false, strike: false, leap: null, reachUp: false };
/** Feet this close below the top of its head (or higher) and right over it count as "over its head". */
const OVER_HEAD_SLACK = 0.3;
/** It counts as down from a leap only after this long in the air (ground contact can flicker at take-off). */
const LEAP_MIN_AIR_TIME = 0.15;

export function initialBrain(): BrainState {
  return { mode: "chasing", timer: 0, unreachable: 0, gaveUpAt: null, homeBlocked: 0, leapCooldown: 0, onHead: 0 };
}

function feet(self: Vec3): Vec3 {
  return { x: self.x, y: self.y - BRUTE.height / 2, z: self.z };
}

/** A leap is ready and has somewhere clear to go (spec 005 items 3 to 6). */
function canLeap(brain: BrainState, p: Perception): boolean {
  return brain.leapCooldown <= 0 && p.grounded && !!p.leapTarget && leapWindowOk(feet(p.self), p.leapTarget);
}

function towards(from: Vec3, to: { x: number; z: number }): { dir: Vec2; distance: number } {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const distance = Math.hypot(dx, dz);
  return { dir: distance === 0 ? STAND_STILL : { x: dx / distance, z: dz / distance }, distance };
}

/** How far the Character's feet are above the Brute's feet. */
function heightAbove(self: Vec3, player: Vec3): number {
  return player.y - BODY_HEIGHT / 2 - (self.y - BRUTE.height / 2);
}

/** Sideways only: the Character is within strike reach of the Brute's body, at any height. */
function closeSideways(self: Vec3, player: Vec3): boolean {
  const gap = Math.hypot(player.x - self.x, player.z - self.z) - BRUTE.radius - CHARACTER_RADIUS;
  return gap <= BRUTE_TUNING.strikeReach;
}

/** The Character is close enough, and at the same level, for a strike to land. */
export function inStrikeReach(self: Vec3, player: Vec3): boolean {
  return closeSideways(self, player) && Math.abs(heightAbove(self, player)) <= ABOVE_MARGIN;
}

/** The Character is right over its head (standing on it or about to): no jump at it, no walking, no giving up. */
function overHead(self: Vec3, player: Vec3): boolean {
  const flat = Math.hypot(player.x - self.x, player.z - self.z);
  return flat < BRUTE.radius + CHARACTER_RADIUS && heightAbove(self, player) >= BRUTE.height - OVER_HEAD_SLACK;
}

/** Spec 005 v1.11: the Character is right below it: too low for a strike, but close enough sideways for one. */
function rightBelow(self: Vec3, player: Vec3): boolean {
  return closeSideways(self, player) && heightAbove(self, player) < -ABOVE_MARGIN;
}

function chase(brain: BrainState, p: Perception, dt: number): { brain: BrainState; intent: Intent } {
  if (overHead(p.self, p.player)) return { brain, intent: IDLE };
  if (p.grounded && inStrikeReach(p.self, p.player)) {
    return { brain: { ...initialBrain(), mode: "windingUp", timer: BRUTE_TUNING.windUp }, intent: IDLE };
  }
  if (canLeap(brain, p)) {
    return { brain: { ...initialBrain(), mode: "crouching", timer: BRUTE_TUNING.leap.crouch }, intent: IDLE };
  }
  const { dir, distance } = towards(p.self, p.player);
  const above = heightAbove(p.self, p.player) > ABOVE_MARGIN;
  // Once it has started trying, it keeps counting while the Character stays above it, even if it drifts away.
  const below = rightBelow(p.self, p.player);
  const trying = p.blocked || below || (above && (distance < TRYING_DISTANCE || brain.unreachable > 0));
  const unreachable = trying ? brain.unreachable + dt : above ? brain.unreachable : 0;
  if (unreachable >= BRUTE_TUNING.giveUpAfter) {
    const gaveUpAt = { x: p.player.x, z: p.player.z, wasAbove: above };
    return { brain: { ...initialBrain(), mode: "leaving", gaveUpAt }, intent: IDLE };
  }
  // Right over the Character on a rim: it walks off it to come down, instead of turning back over him or hopping.
  if (below && p.offRim) return { brain: { ...brain, unreachable }, intent: { ...IDLE, move: p.offRim } };
  const jump = jumpsWhatBlocks(p) || (p.grounded && above && distance < JUMP_AT_DISTANCE);
  // In the air it stops drifting once it is beside the Character, so it comes down next to it, not on its head.
  const move = !p.grounded && closeSideways(p.self, p.player) ? STAND_STILL : dir;
  return { brain: { ...brain, unreachable }, intent: { ...IDLE, move, jump } };
}

/** The visible crouch; at its end the target and the window are checked again (builder's call, spec 005). */
function crouch(brain: BrainState, p: Perception, dt: number): { brain: BrainState; intent: Intent } {
  const timer = brain.timer - dt;
  if (timer > TIMER_EPSILON) return { brain: { ...brain, timer }, intent: IDLE };
  if (!canLeap(brain, p) || !p.leapTarget) return { brain: initialBrain(), intent: IDLE };
  return { brain: { ...initialBrain(), mode: "leaping", timer: 0 }, intent: { ...IDLE, leap: p.leapTarget } };
}

/** In the air on its leap: no steering, no jump. It is down once grounded after a short time in the air. */
function fly(brain: BrainState, p: Perception, dt: number): { brain: BrainState; intent: Intent } {
  const timer = brain.timer + dt;
  if (p.grounded && timer >= LEAP_MIN_AIR_TIME) return { brain: initialBrain(), intent: IDLE };
  return { brain: { ...brain, timer }, intent: IDLE };
}

/** Head-on everywhere: whatever blocks its way, it jumps straight up at it (it never walks round). */
function jumpsWhatBlocks(p: Perception): boolean {
  return p.grounded && p.blocked;
}

/** The Character did something that makes it worth another try: came down from above, or moved away from that spot. */
function worthAnotherTry(spot: GiveUpSpot | null, p: Perception): boolean {
  if (!spot) return true;
  const cameDown = spot.wasAbove && p.playerGrounded && heightAbove(p.self, p.player) <= ABOVE_MARGIN;
  return cameDown || Math.hypot(p.player.x - spot.x, p.player.z - spot.z) > REENGAGE_DISTANCE;
}

function leave(brain: BrainState, p: Perception, dt: number): { brain: BrainState; intent: Intent } {
  if (worthAnotherTry(brain.gaveUpAt, p)) return { brain: initialBrain(), intent: IDLE };
  // Pride (spec 005 v1.6): it never walks off carrying the Character; it stands, like a chasing Brute.
  if (overHead(p.self, p.player)) return { brain, intent: IDLE };
  // Blocked on the way home: it jumps at it for a while, then stops and stands where it is.
  if (brain.homeBlocked >= BRUTE_TUNING.giveUpAfter) return { brain, intent: IDLE };
  // Only walking freely on the ground resets it: a jump at what blocks it keeps counting in the air.
  const homeBlocked = p.blocked || !p.grounded ? brain.homeBlocked + dt : 0;
  const { dir, distance } = towards(p.self, p.spawnPoint);
  return {
    brain: { ...brain, homeBlocked },
    intent: { ...IDLE, move: distance > HOME_RADIUS ? dir : STAND_STILL, jump: jumpsWhatBlocks(p) },
  };
}

function windUp(brain: BrainState, dt: number): { brain: BrainState; intent: Intent } {
  const timer = brain.timer - dt;
  if (timer > TIMER_EPSILON) return { brain: { ...brain, timer }, intent: IDLE };
  return { brain: { ...initialBrain(), mode: "recovering", timer: BRUTE_TUNING.strikeRecover }, intent: { ...IDLE, strike: true } };
}

/** The reach-up wind-up: standing still, visible like the strike's; at its end the punch goes straight up. */
function reachUp(brain: BrainState, dt: number): { brain: BrainState; intent: Intent } {
  const timer = brain.timer - dt;
  if (timer > TIMER_EPSILON) return { brain: { ...brain, timer }, intent: IDLE };
  return { brain: { ...initialBrain(), mode: "recovering", timer: BRUTE_TUNING.strikeRecover }, intent: { ...IDLE, reachUp: true } };
}

/** Once the Character has stood on its head long enough, it notices (unless busy with a swing or a leap). */
function noticed(brain: BrainState): boolean {
  const busy = brain.mode === "windingUp" || brain.mode === "reachingUp" || brain.mode === "crouching" || brain.mode === "leaping";
  return !busy && brain.onHead >= BRUTE_TUNING.headNotice;
}

/** After a strike it can walk after the Character but cannot strike again until the recovery ends. */
function recover(brain: BrainState, p: Perception, dt: number): { brain: BrainState; intent: Intent } {
  const timer = brain.timer - dt;
  const next = timer > TIMER_EPSILON ? { ...brain, timer } : initialBrain();
  const still = inStrikeReach(p.self, p.player) || overHead(p.self, p.player);
  const move = still ? STAND_STILL : towards(p.self, p.player).dir;
  return { brain: next, intent: { ...IDLE, move, jump: jumpsWhatBlocks(p) } };
}

/** One step of the Brute's decisions. The leap cooldown runs in every mode and restarts at take-off. */
export function stepBrain(brain: BrainState, p: Perception, dt: number): { brain: BrainState; intent: Intent } {
  const onHead = p.playerOnHead ? brain.onHead + dt : 0;
  const now = noticed({ ...brain, onHead }) ? { ...initialBrain(), mode: "reachingUp" as const, timer: BRUTE_TUNING.windUp } : brain;
  const { brain: next, intent } = decide(now, p, dt);
  const leapCooldown = intent.leap ? BRUTE_TUNING.leap.cooldown : Math.max(0, brain.leapCooldown - dt);
  return { brain: { ...next, leapCooldown, onHead }, intent };
}

function decide(brain: BrainState, p: Perception, dt: number): { brain: BrainState; intent: Intent } {
  switch (brain.mode) {
    case "crouching":
      return crouch(brain, p, dt);
    case "leaping":
      return fly(brain, p, dt);
    case "windingUp":
      return windUp(brain, dt);
    case "reachingUp":
      return reachUp(brain, dt);
    case "recovering":
      return recover(brain, p, dt);
    case "leaving":
      return leave(brain, p, dt);
    default:
      return chase(brain, p, dt);
  }
}
