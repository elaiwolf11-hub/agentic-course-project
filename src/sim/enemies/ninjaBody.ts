/**
 * Spec 006 items 11 and 16 to 18: the Ninja's body in the Stage. A kinematic capsule with its own character
 * controller (like the Brute's), solid for the Character and the Brute. It runs, runs up faces, is pulled by its
 * grappling hook, and lunges.
 */
import RAPIER from "@dimforge/rapier3d-compat";
import { CONTROLLER_OFFSET, MIN_SLIDE_ANGLE, OBSTACLES, PILLARS, type ObstacleSpec } from "../config";
import { COURSE_PLATFORMS } from "../course";
import type { Vec3 } from "../attacks";
import type { Vec2 } from "../movement";
import { lineClear } from "../sight";
import type { Simulation } from "../simulation";
import { syncCollisionLookup } from "../world";
import { KNOCK_LIFT, advanceKnock, knockMove, startKnock, type KnockState } from "./knock";
import { flatDistance } from "./ninjaBrain";
import { NINJA, NINJA_TUNING as T } from "./ninjaTuning";
import { isStunned, restartStun, tickStun } from "./stun";

export type NinjaMotion = "running" | "wall-running" | "grappling" | "lunging";

export interface NinjaBodyResult {
  /** The lunge touched the Character this step. */
  readonly lungeTouched: boolean;
}

/** The hook's line as the screen draws it: from the hand to the top's near edge. */
export interface HookLine {
  readonly from: Vec3;
  readonly to: Vec3;
}

const HALF_HEIGHT = NINJA.height / 2;
const HALF_SEGMENT = HALF_HEIGHT - NINJA.radius;
const SETTLE_LIFT = 0.02;
/**
 * It counts as arrived this close to its goal (metres, flat). Small, so it really stands in the thin shadow
 * beside a box (ninjaSpots ARRIVE_SLACK); its last step is cut to the distance left, so it never overshoots.
 */
const ARRIVE_DISTANCE = 0.08;
/** Less than this share of the wanted move along its line: it ran into something. */
const BLOCKED_PROGRESS = 0.9;
const MOVE_EPSILON = 1e-6;
/** How far ahead of its surface it looks for the face that blocks it, and how high above its feet (metres). */
const FACE_PROBE_AHEAD = 0.35;
const FACE_PROBE_HEIGHT = 0.3;
/** A face lower than this above its feet is no climb (the controller steps or slides over it). */
const MIN_CLIMB = 0.3;
/** Feet this far above the top: it has climbed out and steps onto the top. */
const CREST_CLEARANCE = 0.05;
/** After cresting it keeps going the way it climbed, without gravity, for this long (seconds). */
const MANTLE_TIME = 0.15;
/** The longest climb or pull (seconds); caught on something, it gives up and falls. */
const MAX_CLIMB_TIME = 2;
const MAX_PULL_TIME = 2;
/** A climb step that gets less than this share of the wanted rise is stuck. */
const CLIMB_STUCK_SHARE = 0.5;
/** The hand sits this far above its centre. */
export const HAND_HEIGHT = 0.4;
/** The hook's end sits this far above the top (metres), so its line clears the edge it grips. */
const HOOK_LIFT = 0.02;
/** The pull ends with its centre this far in from the edge, standing on the top (metres). */
const PULL_INSET = 0.6;
/** A top must be this much above its feet to be worth a hook (metres). */
const MIN_HOOK_RISE = 0.5;
/** Its own top: a top it stands on or over is never hooked (metres, flat). */
const MIN_HOOK_FLAT = 1;
/**
 * Perched: standing with its feet this high or more (metres) while its centre is outside every top. Its rounded
 * feet hang on a top's edge there (verify round 1: over a hiding spot beside a Pillar, in sun).
 */
const PERCH_MIN_FEET = 0.2;
/** A top's edge this close to its body (metres, flat, beyond its radius) can hold it perched. */
const PERCH_EDGE_REACH = 0.1;
/** A lunge touches when the bodies are this close (metres between surfaces), plus the controller's gap. */
const TOUCH_GAP = T.lungeTouchGap + CONTROLLER_OFFSET;

/** The boxes, Pillars and platforms it can run up (no taller than wallRunMaxHeight). */
const CLIMBABLE: readonly ObstacleSpec[] = [...OBSTACLES, ...PILLARS, ...COURSE_PLATFORMS];
/** Item 18: only box and Pillar tops take the hook. */
const HOOKABLE: readonly ObstacleSpec[] = [...OBSTACLES, ...PILLARS];

function clamp(value: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, value));
}

/** The box, Pillar or platform that holds `point` (with a little slack), or null. */
export function obstacleAt(point: Vec3, obstacles: readonly ObstacleSpec[] = CLIMBABLE): ObstacleSpec | null {
  const slack = 0.05;
  return (
    obstacles.find(
      (o) => Math.abs(point.x - o.x) <= o.width / 2 + slack && Math.abs(point.z - o.z) <= o.depth / 2 + slack && point.y < o.height,
    ) ?? null
  );
}

/** Item 18: the hook target for going from `self` (centre) to `goal`, or null. */
export function hookTarget(
  self: Vec3,
  goal: Vec2,
  free: (from: Vec3, direction: Vec3, max: number) => number,
): { anchor: Vec3; end: Vec3 } | null {
  const toGo = flatDistance(self, goal);
  if (toGo <= T.grappleMinDistance) return null;
  const hand = { x: self.x, y: self.y + HAND_HEIGHT, z: self.z };
  const feet = self.y - HALF_HEIGHT;
  let best: { anchor: Vec3; end: Vec3; left: number } | null = null;
  for (const o of HOOKABLE) {
    if (o.height < feet + MIN_HOOK_RISE) continue;
    const hw = o.width / 2;
    const hd = o.depth / 2;
    const edge = { x: clamp(self.x, o.x - hw, o.x + hw), z: clamp(self.z, o.z - hd, o.z + hd) };
    if (flatDistance(edge, self) < MIN_HOOK_FLAT) continue;
    const anchor = { x: edge.x, y: o.height + HOOK_LIFT, z: edge.z };
    if (Math.hypot(anchor.x - hand.x, anchor.y - hand.y, anchor.z - hand.z) > T.grappleReach) continue;
    const left = flatDistance(anchor, goal);
    if (left > toGo - T.grappleGain) continue;
    if (!lineClear(hand, anchor, free)) continue;
    if (best && left >= best.left) continue;
    const inset = Math.min(PULL_INSET, hw, hd);
    const end = {
      x: clamp(anchor.x, o.x - hw + inset, o.x + hw - inset),
      y: o.height + HALF_HEIGHT + SETTLE_LIFT,
      z: clamp(anchor.z, o.z - hd + inset, o.z + hd - inset),
    };
    best = { anchor, end, left };
  }
  return best ? { anchor: best.anchor, end: best.end } : null;
}

/** The gap between the Ninja's capsule at `a` and an upright capsule at `b` (metres between surfaces). */
export function capsuleGap(a: Vec3, b: Vec3, otherRadius: number, otherHalfSegment: number): number {
  const flat = Math.hypot(a.x - b.x, a.z - b.z);
  const along = Math.max(0, Math.abs(a.y - b.y) - (HALF_SEGMENT + otherHalfSegment));
  return Math.hypot(flat, along) - NINJA.radius - otherRadius;
}

/** Flat distance from `p` to the footprint of `o` (0 inside it), and the nearest footprint point. */
function nearestOnFootprint(p: Vec2, o: ObstacleSpec): { point: Vec2; distance: number } {
  const point = { x: clamp(p.x, o.x - o.width / 2, o.x + o.width / 2), z: clamp(p.z, o.z - o.depth / 2, o.z + o.depth / 2) };
  return { point, distance: flatDistance(p, point) };
}

/**
 * The way off a top's edge for a body whose feet hang on it (feet above the ground, centre outside every top),
 * or null when it is not perched. Flat, unit length: straight away from the nearest edge.
 */
export function perchedStepOff(centre: Vec3, feet: number): Vec2 | null {
  if (feet < PERCH_MIN_FEET) return null;
  const flat = { x: centre.x, z: centre.z };
  const near = CLIMBABLE.map((o) => ({ o, ...nearestOnFootprint(flat, o) }));
  if (near.some((n) => n.distance <= MOVE_EPSILON)) return null; // its centre is over a top: it stands on it
  const edge = near.find((n) => n.distance <= NINJA.radius + PERCH_EDGE_REACH && n.o.height >= feet - NINJA.radius);
  if (!edge) return null;
  return { x: (flat.x - edge.point.x) / edge.distance, z: (flat.z - edge.point.z) / edge.distance };
}

export class NinjaBody {
  private readonly body: RAPIER.RigidBody;
  private readonly collider: RAPIER.Collider;
  private readonly controller: RAPIER.KinematicCharacterController;
  private motionNow: NinjaMotion = "running";
  private verticalSpeed = 0;
  private groundedNow = false;
  private climbDirection: Vec2 = { x: 0, z: 0 };
  private climbTop = 0;
  private climbTime = 0;
  private mantleLeft = 0;
  private hook: { anchor: Vec3; end: Vec3; time: number } | null = null;
  private hookCooldown = 0;
  private lungeLeft = 0;
  /** Spec 007a: the knock-away push while it lasts, or null. */
  private knockNow: KnockState | null = null;
  /** Spec 007a-2: seconds of stun left (0 when not stunned). */
  private stunLeft = 0;

  constructor(
    private readonly sim: Simulation,
    spawn: Vec2,
    feetHeight = 0,
  ) {
    const { world } = sim.physics;
    const y = feetHeight + HALF_HEIGHT + SETTLE_LIFT;
    this.body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(spawn.x, y, spawn.z));
    this.collider = world.createCollider(RAPIER.ColliderDesc.capsule(HALF_SEGMENT, NINJA.radius), this.body);
    this.controller = world.createCharacterController(CONTROLLER_OFFSET);
    this.controller.setUp({ x: 0, y: 1, z: 0 });
    this.controller.setSlideEnabled(true);
    this.controller.setMinSlopeSlideAngle(MIN_SLIDE_ANGLE);
    syncCollisionLookup(world);
    sim.addEnemyCollider(this.collider);
  }

  /** Centre of the capsule. */
  get position(): Vec3 {
    const p = this.body.translation();
    return { x: p.x, y: p.y, z: p.z };
  }

  get feetHeight(): number {
    return this.body.translation().y - HALF_HEIGHT;
  }

  get motion(): NinjaMotion {
    return this.motionNow;
  }

  /** Standing on something, running (not climbing, pulled or lunging): it may throw or start a lunge. */
  get canAct(): boolean {
    return this.motionNow === "running" && this.groundedNow && this.verticalSpeed <= 0 && this.mantleLeft <= 0 && !this.knockNow && !this.stunned;
  }

  /** Spec 007a reading 5: pushed by the knock-away, from the knock until it stands again after the push. */
  get knocked(): boolean {
    return this.knockNow !== null;
  }

  /** Spec 007a: pushed `distance` m along `direction` (flat); a wall-run, hook pull, lunge or perch ends at once. */
  knock(direction: Vec2, distance: number, lift = KNOCK_LIFT): void {
    this.knockNow = startKnock(direction, distance);
    this.endOwnMove();
    this.verticalSpeed = lift; // spec 007d: a body hit sets its own upward start
    this.stunLeft = 0;
  }

  /** Spec 007a-2: stunned by a Spirit Warrior blow; it does nothing of its own meanwhile. */
  get stunned(): boolean {
    return isStunned(this.stunLeft);
  }

  /**
   * Spec 007a-2 criteria 1 and 2 (reading 1): a blow stuns it for `seconds` (a new blow restarts the time). A
   * wall-run, hook pull, lunge or mantle ends; in the air it falls under gravity only. Ignored while pushed.
   */
  stun(seconds: number): void {
    if (this.knockNow) return;
    this.stunLeft = restartStun(this.stunLeft, seconds);
    this.endOwnMove();
    this.verticalSpeed = Math.min(this.verticalSpeed, 0);
  }

  /** Spec 007a-4: held by the debug hook: a wall-run, hook pull, lunge or mantle ends; in the air it falls. */
  holdStill(): void {
    this.endOwnMove();
    this.verticalSpeed = Math.min(this.verticalSpeed, 0);
  }

  private endOwnMove(): void {
    this.motionNow = "running";
    this.hook = null;
    this.lungeLeft = 0;
    this.mantleLeft = 0;
  }

  /** One stunned step: no steering, only gravity moves it. */
  private fallStunned(dt: number): void {
    this.stunLeft = tickStun(this.stunLeft, dt);
    if (this.groundedNow && this.verticalSpeed <= 0) this.verticalSpeed = 0;
    else this.verticalSpeed -= T.gravity * dt;
    this.moveBody({ x: 0, y: this.verticalSpeed * dt, z: 0 });
    if (this.groundedNow && this.verticalSpeed <= 0) this.verticalSpeed = 0;
  }

  /** The hook's line while it is pulled, or null. */
  get hookLine(): HookLine | null {
    if (!this.hook) return null;
    const p = this.body.translation();
    return { from: { x: p.x, y: p.y + HAND_HEIGHT, z: p.z }, to: this.hook.anchor };
  }

  /** Item 11: start the lunge at the Character. */
  startLunge(): void {
    this.motionNow = "lunging";
    this.lungeLeft = T.lungeMaxTime;
    this.hook = null;
    this.verticalSpeed = 0;
  }

  /** Moves the Ninja for `dt` seconds toward `goal` (or still), or on with its climb, pull or lunge. */
  step(goal: Vec2 | null, player: Vec3, dt: number): NinjaBodyResult {
    this.hookCooldown = Math.max(0, this.hookCooldown - dt);
    if (this.knockNow) {
      this.knockNow = this.flyKnocked(this.knockNow, dt);
      return { lungeTouched: false };
    }
    if (this.stunned) {
      this.fallStunned(dt);
      return { lungeTouched: false };
    }
    switch (this.motionNow) {
      case "lunging":
        return this.lunge(player, dt);
      case "wall-running":
        this.climb(dt);
        return { lungeTouched: false };
      case "grappling":
        this.pull(dt);
        return { lungeTouched: false };
      default:
        this.run(goal, dt);
        return { lungeTouched: false };
    }
  }

  private run(goal: Vec2 | null, dt: number): void {
    if (goal && this.canAct && this.hookCooldown <= 0 && this.tryHook(goal, dt)) return;
    const p = this.body.translation();
    const mantling = this.mantleLeft > 0;
    // Hanging on a top's edge is never standing: it steps off first, then walks back to its goal on the ground.
    const stepOff = !mantling && this.groundedNow ? perchedStepOff(p, this.feetHeight) : null;
    const direction = mantling ? this.climbDirection : (stepOff ?? this.directionTo(goal));
    const distance = goal && !mantling && !stepOff ? flatDistance(p, goal) : Infinity;
    const step = Math.min(NINJA.speed * dt, distance);
    if (mantling) {
      this.mantleLeft -= dt;
      this.verticalSpeed = 0;
    } else if (this.groundedNow && this.verticalSpeed <= 0) this.verticalSpeed = 0;
    else this.verticalSpeed -= T.gravity * dt;
    const desired = { x: direction.x * step, y: this.verticalSpeed * dt, z: direction.z * step };
    if (!mantling && !stepOff && this.blockedAlongLine(desired) && this.tryWallRun(direction)) return;
    this.moveBody(desired);
  }

  /** One pushed step through its controller: its own gravity, no steering; the push left after it, or null. */
  private flyKnocked(knock: KnockState, dt: number): KnockState | null {
    this.verticalSpeed -= T.gravity * dt;
    const push = knockMove(knock, dt);
    const desired = { x: push.x, y: this.verticalSpeed * dt, z: push.z };
    const move = this.moveBody(desired);
    const bumped = this.verticalSpeed > 0 && move.y < desired.y * CLIMB_STUCK_SHARE;
    if (bumped || (this.groundedNow && this.verticalSpeed <= 0)) this.verticalSpeed = 0;
    return advanceKnock(knock, dt, this.groundedNow && this.verticalSpeed <= 0);
  }

  private directionTo(goal: Vec2 | null): Vec2 {
    if (!goal) return { x: 0, z: 0 };
    const p = this.body.translation();
    const dx = goal.x - p.x;
    const dz = goal.z - p.z;
    const length = Math.hypot(dx, dz);
    return length <= ARRIVE_DISTANCE ? { x: 0, z: 0 } : { x: dx / length, z: dz / length };
  }

  /** Judged as if the Character and the Brute were not there: only the Stage makes it climb. */
  private blockedAlongLine(desired: Vec3): boolean {
    const wanted = Math.hypot(desired.x, desired.z);
    if (wanted <= MOVE_EPSILON) return false;
    const allowed = this.computeMove(desired, false);
    const progress = (allowed.x * desired.x + allowed.z * desired.z) / wanted;
    return progress < wanted * BLOCKED_PROGRESS;
  }

  /** Item 17: a box, Pillar or platform no taller than 12 m in the way: run up it. */
  private tryWallRun(direction: Vec2): boolean {
    const p = this.body.translation();
    const reach = NINJA.radius + FACE_PROBE_AHEAD;
    const feet = p.y - HALF_HEIGHT;
    const face = obstacleAt({ x: p.x + direction.x * reach, y: feet + FACE_PROBE_HEIGHT, z: p.z + direction.z * reach });
    if (!face || face.height > T.wallRunMaxHeight || face.height - feet < MIN_CLIMB) return false;
    this.motionNow = "wall-running";
    this.climbDirection = direction;
    this.climbTop = face.height;
    this.climbTime = 0;
    this.verticalSpeed = 0;
    return true;
  }

  /** Straight up the face at its run speed; at the top it steps on. */
  private climb(dt: number): void {
    this.climbTime += dt;
    const wanted = NINJA.speed * dt;
    const move = this.moveBody({ x: 0, y: wanted, z: 0 });
    const crested = this.feetHeight >= this.climbTop + CREST_CLEARANCE;
    const stuck = move.y < wanted * CLIMB_STUCK_SHARE || this.climbTime > MAX_CLIMB_TIME;
    if (crested) {
      this.motionNow = "running";
      this.mantleLeft = MANTLE_TIME;
      this.verticalSpeed = 0;
    } else if (stuck) {
      this.motionNow = "running";
      this.verticalSpeed = 0;
    }
  }

  private tryHook(goal: Vec2, dt: number): boolean {
    const free = (from: Vec3, direction: Vec3, max: number): number => this.sim.freeDistance(from, direction, max);
    const target = hookTarget(this.position, goal, free);
    if (!target || this.pullBlockedAtOnce(target.end, dt)) return false;
    this.hook = { ...target, time: 0 };
    this.hookCooldown = T.grappleCooldown;
    this.motionNow = "grappling";
    this.verticalSpeed = 0;
    return true;
  }

  /**
   * The Character or another Enemy right on the pull's line would stop it on its first step, so the hook would
   * show "grappling" for one step and go nowhere (verify round 1: right after a lunge, touching the Character).
   */
  private pullBlockedAtOnce(end: Vec3, dt: number): boolean {
    const p = this.body.translation();
    const d = { x: end.x - p.x, y: end.y - p.y, z: end.z - p.z };
    const left = Math.hypot(d.x, d.y, d.z);
    if (left <= MOVE_EPSILON) return false;
    const length = Math.min(T.grappleSpeed * dt, left);
    const allowed = this.moveAgainstBodies({ x: (d.x / left) * length, y: (d.y / left) * length, z: (d.z / left) * length });
    return Math.hypot(allowed.x, allowed.y, allowed.z) < length * BLOCKED_PROGRESS;
  }

  /**
   * Item 18: along the line at the pull speed, straight to the top (the line was clear of the Stage when fired).
   * The Character or another Enemy in the way ends the pull where it touches them, and it falls from there.
   */
  private pull(dt: number): void {
    const hook = this.hook;
    if (!hook) {
      this.motionNow = "running";
      return;
    }
    const time = hook.time + dt;
    const p = this.body.translation();
    const d = { x: hook.end.x - p.x, y: hook.end.y - p.y, z: hook.end.z - p.z };
    const left = Math.hypot(d.x, d.y, d.z);
    if (time > MAX_PULL_TIME || left <= MOVE_EPSILON) {
      this.endPull();
      return;
    }
    const length = Math.min(T.grappleSpeed * dt, left);
    const wanted = { x: (d.x / left) * length, y: (d.y / left) * length, z: (d.z / left) * length };
    const allowed = this.moveAgainstBodies(wanted);
    this.placeAt({ x: p.x + allowed.x, y: p.y + allowed.y, z: p.z + allowed.z });
    const blocked = Math.hypot(allowed.x, allowed.y, allowed.z) < length * BLOCKED_PROGRESS;
    if (blocked || length >= left) this.endPull();
    else this.hook = { ...hook, time };
  }

  private endPull(): void {
    this.hook = null;
    this.motionNow = "running";
    this.verticalSpeed = 0;
  }

  /** The part of `desired` it can move before touching the Character or another Enemy (the Stage is not checked). */
  private moveAgainstBodies(desired: Vec3): Vec3 {
    const { characterCollider } = this.sim.physics;
    const own = this.collider.handle;
    const bodiesOnly = (other: RAPIER.Collider): boolean =>
      other.handle !== own && (other.handle === characterCollider.handle || this.sim.isEnemyCollider(other));
    this.controller.computeColliderMovement(this.collider, desired, undefined, undefined, bodiesOnly);
    const move = this.controller.computedMovement();
    return { x: move.x, y: move.y, z: move.z };
  }

  /** Item 11: a straight flying dash at the Character, steering after it, no gravity. */
  private lunge(player: Vec3, dt: number): NinjaBodyResult {
    this.lungeLeft -= dt;
    const p = this.body.translation();
    const d = { x: player.x - p.x, y: player.y - p.y, z: player.z - p.z };
    const length = Math.hypot(d.x, d.y, d.z);
    if (length > MOVE_EPSILON) {
      const step = T.lungeSpeed * dt;
      this.moveBody({ x: (d.x / length) * step, y: (d.y / length) * step, z: (d.z / length) * step });
    }
    const touched = capsuleGap(this.position, player, NINJA.radius, HALF_SEGMENT) <= TOUCH_GAP;
    if (touched || this.lungeLeft <= 0) {
      this.motionNow = "running";
      this.verticalSpeed = 0;
    }
    return { lungeTouched: touched };
  }

  /** The move the controller allows; `solidBodies` false lets it pass through the Character and other Enemies. */
  private computeMove(desired: Vec3, solidBodies: boolean): Vec3 {
    const { characterCollider } = this.sim.physics;
    const filter = solidBodies
      ? undefined
      : (other: RAPIER.Collider): boolean => other.handle !== characterCollider.handle && !this.sim.isEnemyCollider(other);
    this.controller.computeColliderMovement(this.collider, desired, undefined, undefined, filter);
    const move = this.controller.computedMovement();
    return { x: move.x, y: move.y, z: move.z };
  }

  private moveBody(desired: Vec3): Vec3 {
    const move = this.computeMove(desired, true);
    const from = this.body.translation();
    this.body.setTranslation({ x: from.x + move.x, y: from.y + move.y, z: from.z + move.z }, true);
    syncCollisionLookup(this.sim.physics.world);
    this.groundedNow = this.controller.computedGrounded();
    return move;
  }

  private placeAt(spot: Vec3): void {
    this.body.setTranslation(spot, true);
    syncCollisionLookup(this.sim.physics.world);
    this.groundedNow = false;
  }

  /** Takes the Ninja out of the Stage (defeat, Insert, Run over). */
  dispose(): void {
    const { world } = this.sim.physics;
    this.sim.removeEnemyCollider(this.collider);
    world.removeCharacterController(this.controller);
    world.removeRigidBody(this.body);
    syncCollisionLookup(world);
  }
}
