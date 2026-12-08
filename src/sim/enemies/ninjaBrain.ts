/**
 * Spec 006 items 3 and 9 to 15: what the Ninja wants to do, as plain logic. No physics here: the actor feeds
 * in what it senses (seen, the line to the Character, where the camera looks) and the body carries it out.
 */
import { STAGE_HALF_SIZE } from "../config";
import type { Vec3 } from "../attacks";
import type { Vec2 } from "../movement";
import { NINJA, NINJA_TUNING as T } from "./ninjaTuning";
import { SOLIDS, isClearOfSolids } from "./spawn";

/** "moving to throw": throwing, but its line is blocked, so it runs to a spot with a clear line (006c v1.3 item 1). */
export type NinjaMode = "hiding" | "stalking" | "throwing" | "moving to throw" | "assassinating";

/** 006c Reading 9: "moving to throw" is part of throwing for being seen, the 2 s unseen rule and the lunge rule. */
export function isThrowingMode(mode: NinjaMode): boolean {
  return mode === "throwing" || mode === "moving to throw";
}

export interface NinjaBrainState {
  readonly mode: NinjaMode;
  /** Seconds until the assassination is ready again (0: ready). */
  readonly assassinateIn: number;
  /** Seconds until the next shuriken may leave its hand. */
  readonly throwIn: number;
  /** Seconds in a row it has not been seen (counts while throwing). */
  readonly unseenFor: number;
  /** The hiding spot it picked, or null (none picked yet, or none exists). */
  readonly hideSpot: Vec2 | null;
  /** Seconds left of the current lunge. */
  readonly lungeLeft: number;
  /** While throwing with its line blocked: the spot with a clear line it runs to, or null (006c item 1). */
  readonly throwSpot: Vec2 | null;
  /** Seconds until it may search for a throw spot again; until then it keeps the last result, also "none". */
  readonly throwSpotSearchIn: number;
  /** Throw spots it reached, standing, with its line still blocked: never picked again while it throws. */
  readonly failedThrowSpots: readonly Vec2[];
}

export interface NinjaSenses {
  /** Its centre. */
  readonly self: Vec3;
  /** The Character's centre. */
  readonly player: Vec3;
  /** Seen by the camera this step (sight.ts isSeen). */
  readonly seen: boolean;
  /** The Character punched or slashed it this step (item 8: counts as seen). */
  readonly wasHit: boolean;
  /** Standing on something and not climbing or pulled by its hook: it may throw or start a lunge (reading 9). */
  readonly canAct: boolean;
  /** Nothing of the Stage on the straight line between their centres. */
  readonly lineToPlayer: boolean;
  /** It may throw from here (006c Reading 10: the line from its body centre is clear). Default: lineToPlayer. */
  readonly throwLine?: boolean;
  /** Where the camera looks, flat, unit length. */
  readonly cameraForward: Vec2;
  /** The lunge touched the Character on the last step, so it is over. */
  readonly lungeTouched: boolean;
  /** Picks a hiding spot for the Character's current spot (item 9), or null if none exists. */
  readonly findHideSpot: (player: Vec2) => Vec2 | null;
  /**
   * Picks a spot 8 to 25 m from the Character with a clear throw line, nearest `self`, never one near a spot in
   * `skip` (006c item 1). Default: none.
   */
  readonly findThrowSpot?: (self: Vec2, player: Vec3, skip: readonly Vec2[]) => Vec2 | null;
}

export interface NinjaDecision {
  readonly state: NinjaBrainState;
  /** Where to run to on the ground, or null to stand still. */
  readonly goal: Vec2 | null;
  /** Throw a shuriken at this point (the Character's centre now), or null. */
  readonly throwAt: Vec3 | null;
  /** Start the lunge this step. */
  readonly startLunge: boolean;
}

/** Goals stay this far inside the edge walls (metres). */
const EDGE_MARGIN = 2;
/** While throwing and too close or too far, it heads for this flat distance from the Character (metres). */
const THROW_KEEP_DISTANCE = (T.throwMinDistance + T.throwMaxDistance) / 2;
/** Float slack for fixed-step timers. */
const TIMER_EPSILON = 1e-9;

export function initialNinjaBrain(): NinjaBrainState {
  return { mode: "hiding", assassinateIn: 0, throwIn: 0, unseenFor: 0, hideSpot: null, lungeLeft: 0, throwSpot: null, throwSpotSearchIn: 0, failedThrowSpots: [] };
}

export function flatDistance(a: { x: number; z: number }, b: { x: number; z: number }): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function clampToStage(p: Vec2): Vec2 {
  const reach = STAGE_HALF_SIZE - EDGE_MARGIN;
  return { x: Math.max(-reach, Math.min(reach, p.x)), z: Math.max(-reach, Math.min(reach, p.z)) };
}

/** Extra room, on top of the Ninja's radius, between a moved stalk spot and the solid it was in (006b Reading 10). */
const STALK_CLEARANCE = 0.3;
/** Fallback search for open ground when the sides of the solid are blocked too: ring step and reach, in metres. */
const RING_STEP = 0.5;
const RING_REACH = 20;
const RING_DIRECTIONS = 16;

/**
 * 006b items 6 and 7: about 8 m behind the Character on the camera's side (the camera looks along
 * `cameraForward`). A spot inside or on a box, Pillar or platform moves to the nearest open ground around it.
 */
export function stalkSpot(player: Vec2, cameraForward: Vec2): Vec2 {
  const spot = clampToStage({ x: player.x - cameraForward.x * T.stalkBehind, z: player.z - cameraForward.z * T.stalkBehind });
  return nearestClearGround(spot);
}

/** `p` itself when the Ninja's body fits there; otherwise the nearest point, flat, where it does. */
function nearestClearGround(p: Vec2): Vec2 {
  const margin = NINJA.radius + STALK_CLEARANCE;
  if (isClearOfSolids(p, margin)) return p;
  const fits = (q: Vec2): boolean => isClearOfSolids(q, margin) && sameAsClamped(q);
  const sides = SOLIDS.filter((o) => Math.abs(p.x - o.x) <= o.width / 2 + margin && Math.abs(p.z - o.z) <= o.depth / 2 + margin).flatMap((o) => {
    const out = margin + 0.01;
    return [
      { x: o.x - o.width / 2 - out, z: p.z },
      { x: o.x + o.width / 2 + out, z: p.z },
      { x: p.x, z: o.z - o.depth / 2 - out },
      { x: p.x, z: o.z + o.depth / 2 + out },
    ];
  });
  const best = nearestOf(p, sides.filter(fits));
  return best ?? ringSearch(p, fits) ?? p;
}

function sameAsClamped(q: Vec2): boolean {
  const c = clampToStage(q);
  return c.x === q.x && c.z === q.z;
}

function nearestOf(p: Vec2, points: readonly Vec2[]): Vec2 | null {
  return points.reduce<Vec2 | null>((best, q) => (best === null || flatDistance(p, q) < flatDistance(p, best) ? q : best), null);
}

function ringSearch(p: Vec2, fits: (q: Vec2) => boolean): Vec2 | null {
  for (let r = RING_STEP; r <= RING_REACH; r += RING_STEP) {
    const ring = Array.from({ length: RING_DIRECTIONS }, (_, i) => {
      const a = (i / RING_DIRECTIONS) * Math.PI * 2;
      return { x: p.x + Math.cos(a) * r, z: p.z + Math.sin(a) * r };
    });
    const hit = ring.find(fits);
    if (hit) return hit;
  }
  return null;
}

/** Item 13: where a throwing Ninja heads so it stays 8 to 25 m from the Character, or null to stand still. */
export function throwingGoal(self: Vec2, player: Vec2): Vec2 | null {
  const distance = flatDistance(self, player);
  if (distance >= T.throwMinDistance && distance <= T.throwMaxDistance) return null;
  const away = distance > TIMER_EPSILON ? { x: (self.x - player.x) / distance, z: (self.z - player.z) / distance } : { x: 1, z: 0 };
  return clampToStage({ x: player.x + away.x * THROW_KEEP_DISTANCE, z: player.z + away.z * THROW_KEEP_DISTANCE });
}

function ready(state: NinjaBrainState): boolean {
  return state.assassinateIn <= TIMER_EPSILON;
}

/** Hiding or stalking (item 9 / 10): stalking when the assassination is ready and the Character within 25 m. */
function waitingMode(state: NinjaBrainState, s: NinjaSenses): NinjaMode {
  return ready(state) && flatDistance(s.self, s.player) <= T.stalkRange ? "stalking" : "hiding";
}

function tickTimers(state: NinjaBrainState, dt: number): NinjaBrainState {
  return {
    ...state,
    assassinateIn: Math.max(0, state.assassinateIn - dt),
    throwIn: Math.max(0, state.throwIn - dt),
    lungeLeft: Math.max(0, state.lungeLeft - dt),
    throwSpotSearchIn: Math.max(0, state.throwSpotSearchIn - dt),
  };
}

/** Item 11: every condition for starting the lunge (reading 3: "not seen" on the step it starts). */
function canLunge(state: NinjaBrainState, s: NinjaSenses): boolean {
  return ready(state) && s.canAct && !s.seen && !s.wasHit && s.lineToPlayer && flatDistance(s.self, s.player) <= T.lungeRange;
}

function lunge(state: NinjaBrainState): NinjaDecision {
  const next = { ...state, mode: "assassinating" as const, lungeLeft: T.lungeMaxTime, assassinateIn: T.assassinateCooldown };
  return { state: next, goal: null, throwAt: null, startLunge: true };
}

/** One fixed step of the Ninja's plan. */
export function stepNinjaBrain(previous: NinjaBrainState, s: NinjaSenses, dt: number): NinjaDecision {
  const state = tickTimers(previous, dt);
  if (state.mode === "assassinating") return stepLunge(state, s);
  const seen = s.seen || s.wasHit;
  if (seen) return stepThrowing(isThrowingMode(state.mode) ? { ...state, unseenFor: 0 } : startThrowing(state), s);
  if (isThrowingMode(state.mode)) {
    // Reading 28: unseen and every lunge condition holds, so it lunges instead of throwing out the 2 s.
    if (canLunge(state, s)) return lunge({ ...state, unseenFor: 0 });
    const unseenFor = state.unseenFor + dt;
    if (unseenFor < T.backToHidingAfter - TIMER_EPSILON) return stepThrowing({ ...state, unseenFor }, s);
    return stepWaiting({ ...state, mode: waitingMode(state, s), unseenFor: 0, hideSpot: null }, s);
  }
  return stepWaiting({ ...state, mode: waitingMode(state, s) }, s);
}

function startThrowing(state: NinjaBrainState): NinjaBrainState {
  return { ...state, mode: "throwing", unseenFor: 0, throwSpot: null, throwSpotSearchIn: 0, failedThrowSpots: [], throwIn: Math.max(state.throwIn, T.firstThrowAfter) };
}

/** Item 12: after a lunge (or when spec 007a's knock-away cuts it short) it goes back to hiding. */
export function endLunge(state: NinjaBrainState): NinjaBrainState {
  return state.mode === "assassinating" ? { ...state, mode: "hiding", lungeLeft: 0, hideSpot: null } : state;
}

/** Item 11 and 12: the lunge runs until it touches or its time is up; then back to hiding. */
function stepLunge(state: NinjaBrainState, s: NinjaSenses): NinjaDecision {
  if (s.lungeTouched || state.lungeLeft <= TIMER_EPSILON) {
    return { state: endLunge(state), goal: null, throwAt: null, startLunge: false };
  }
  return { state, goal: null, throwAt: null, startLunge: false };
}

/**
 * Item 13 and 14: keep 8 to 25 m and throw about once per second (only while standing: reading 9), and only along
 * a clear line (006c v1.2 item 1): with the line blocked it runs to a spot with a clear line instead, its state
 * "moving to throw" (v1.3), and reads "throwing" again from the step it can throw.
 */
function stepThrowing(previous: NinjaBrainState, s: NinjaSenses): NinjaDecision {
  if (!(s.throwLine ?? s.lineToPlayer)) return stepToThrowSpot(previous, s);
  const spot = previous.throwSpot;
  if (standsAtThrowSpot(spot, s)) return throwFrom({ ...previous, mode: "throwing" }, spot, s);
  // A clear line short of its spot ends the run there: the next blocked step searches afresh.
  return throwFrom({ ...previous, mode: "throwing", throwSpot: null, throwSpotSearchIn: 0 }, throwingGoal(s.self, s.player), s);
}

/**
 * Throwing from the throw spot it reached, it stands there (the spot is its goal, so it does not stop short on an
 * edge and slip back behind it) until the Character leaves 8 to 25 m of the spot.
 */
function standsAtThrowSpot(spot: Vec2 | null, s: NinjaSenses): spot is Vec2 {
  return spot !== null && flatDistance(s.self, spot) <= T.throwSpotArrive && inThrowRange(spot, s.player);
}

function throwFrom(state: NinjaBrainState, goal: Vec2 | null, s: NinjaSenses): NinjaDecision {
  if (!s.canAct || state.throwIn > TIMER_EPSILON) return { state, goal, throwAt: null, startLunge: false };
  return { state: { ...state, throwIn: T.throwEvery }, goal, throwAt: s.player, startLunge: false };
}

function inThrowRange(spot: Vec2, player: Vec3): boolean {
  const distance = flatDistance(spot, player);
  return distance >= T.throwMinDistance && distance <= T.throwMaxDistance;
}

/**
 * It keeps running to its throw spot until it gets there or the spot leaves 8 to 25 m from the Character. Once
 * there (or with none found) it keeps that result until the next search is due: each search tests many spots.
 */
function keepsThrowSpot(state: NinjaBrainState, s: NinjaSenses): boolean {
  const spot = state.throwSpot;
  if (spot !== null && !inThrowRange(spot, s.player)) return false;
  if (spot !== null && flatDistance(s.self, spot) > T.throwSpotArrive) return true;
  return state.throwSpotSearchIn > TIMER_EPSILON;
}

/**
 * Standing on its spot with the line still blocked: the spot's line only grazed a corner, and the body stops a few
 * centimetres off it. That spot would be found again on every search, so it is given up for good (criterion 1).
 */
function failedAtThrowSpot(spot: Vec2 | null, s: NinjaSenses): spot is Vec2 {
  return spot !== null && s.canAct && flatDistance(s.self, spot) <= T.throwSpotArrive;
}

type ThrowSpotSearch = Pick<NinjaBrainState, "throwSpot" | "throwSpotSearchIn" | "failedThrowSpots">;

function searchThrowSpot(state: NinjaBrainState, s: NinjaSenses): ThrowSpotSearch {
  const spot = state.throwSpot;
  const isNewFailure = failedAtThrowSpot(spot, s) && !state.failedThrowSpots.some((q) => q.x === spot.x && q.z === spot.z);
  const failedThrowSpots = isNewFailure ? [...state.failedThrowSpots, spot as Vec2] : state.failedThrowSpots;
  if (keepsThrowSpot(state, s)) return { throwSpot: spot, throwSpotSearchIn: state.throwSpotSearchIn, failedThrowSpots };
  const throwSpot = s.findThrowSpot?.({ x: s.self.x, z: s.self.z }, s.player, failedThrowSpots) ?? null;
  return { throwSpot, throwSpotSearchIn: T.throwSpotSearchEvery, failedThrowSpots };
}

function stepToThrowSpot(state: NinjaBrainState, s: NinjaSenses): NinjaDecision {
  const { throwSpot, throwSpotSearchIn, failedThrowSpots } = searchThrowSpot(state, s);
  const goal = throwSpot ?? throwingGoal(s.self, s.player);
  return { state: { ...state, mode: "moving to throw", throwSpot, throwSpotSearchIn, failedThrowSpots }, goal, throwAt: null, startLunge: false };
}

/** Item 9 and 10: go to the hiding spot, or the stalk spot; lunge when everything allows it. */
function stepWaiting(state: NinjaBrainState, s: NinjaSenses): NinjaDecision {
  if (state.mode === "stalking") {
    if (canLunge(state, s)) return lunge(state);
    return { state: { ...state, hideSpot: null }, goal: stalkSpot(s.player, s.cameraForward), throwAt: null, startLunge: false };
  }
  const keep = state.hideSpot !== null && flatDistance(state.hideSpot, s.player) > T.hideRepickDistance;
  const hideSpot = keep ? state.hideSpot : s.findHideSpot({ x: s.player.x, z: s.player.z });
  return { state: { ...state, hideSpot }, goal: hideSpot, throwAt: null, startLunge: false };
}
