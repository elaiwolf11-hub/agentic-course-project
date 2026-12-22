import RAPIER from "@dimforge/rapier3d-compat";
import {
  ACCEL_TIME,
  AIR_JUMPS,
  BODY_HEIGHT,
  CHARACTER_RADIUS,
  CONTROLLER_OFFSET,
  EDGE_GRACE_TIME,
  GRAVITY,
  MIN_SLIDE_ANGLE,
  JUMP_SPEED,
  DASH_MULTIPLIER,
  RUN_SPEED,
  STAGE_CEILING,
  STAGE_HALF_SIZE,
  START_POSITION,
} from "./config";
import { KNOCKBACK_DURATION } from "./combatConfig";
import { INITIAL_DASH, isDashing, tickDash, tryStartDash, type DashState } from "./dash";
import { endTakeOff, flightDirection, flightMove, isFastFlight, lengthOf, NOT_FLYING, toggleFlight, type FlightState, type FlightStats } from "./flight";
import { dot, longestWayPast, type BodyAgainstHim } from "./slideWay";
import type { SimInput } from "./input";
import {
  approachVelocity,
  cameraForward,
  inputDirection,
  isMoving,
  normalizeVec2,
  scaleVec2,
  speedOf,
  type Vec2,
} from "./movement";
import { createStageWorld, initPhysics, syncCollisionLookup, type StageWorld } from "./world";

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** Read-only view of the Character, replaced (not mutated) on every step. */
export interface CharacterState {
  /** Centre of the capsule. The feet are BODY_HEIGHT / 2 lower. */
  readonly position: Vec3;
  readonly velocity: Vec3;
  readonly grounded: boolean;
  readonly dashCharges: number;
  readonly dashing: boolean;
  /** Spec 005 item 9: held under a Brute that leapt onto it; it cannot move or act. */
  readonly pinned: boolean;
  /** Spec 008d reading 12: how many jumps it made so far, and how many of them in the air. */
  readonly jumps: number;
  readonly airJumps: number;
  /** Spec 014: in Flight (F), and flying fast in it (Shift held while moving level, reading 2). */
  readonly inFlight: boolean;
  readonly flightFast: boolean;
}

export interface SimulationOptions {
  /** Starting spot (default: the Stage centre). `feetHeight` puts the feet on a raised top (default: the ground). */
  readonly start?: { readonly x: number; readonly z: number; readonly feetHeight?: number };
  /** Spec 007a: peak height of each jump in metres (default: JUMP_HEIGHT, the Test Character's jump). */
  readonly jumpHeight?: number;
  /** Spec 007c: top run speed in m/s (default: RUN_SPEED, the Test Character's run). The dash is a multiple of it. */
  readonly runSpeed?: number;
  /** Spec 014 criterion 12: the Character can fly, with these numbers. With none, F, X and held Space and Shift do nothing. */
  readonly flight?: FlightStats;
}

const GROUND_CENTRE_HEIGHT = BODY_HEIGHT / 2;
const SETTLE_LIFT = 0.02;
/** If the controller allowed less than this share of the wanted move on an axis, that axis counts as blocked. */
const BLOCKED_FRACTION = 0.5;
/** How far off a steep contact a blocked fall is moved, so the slide along it is not blocked too (metres). */
const SLIDE_CLEARANCE = 0.02;
/** Spec 014: how near a body counts as being against his (metres): the gap the engine keeps, and a little more. */
const TOUCH_REACH = CONTROLLER_OFFSET * 1.5;
const NO_BODIES: ReadonlyMap<number, BodyAgainstHim> = new Map();
/** How far below the capsule to look for footing: the controller's gap plus a little slack. */
const FOOTING_PROBE = CONTROLLER_OFFSET * 5;
const DOWN = { x: 0, y: -1, z: 0 } as const;
const NO_ROTATION = { x: 0, y: 0, z: 0, w: 1 } as const;
/**
 * Radius of the footing column: wider than the strip of a box edge where the contact is flatter than
 * MIN_SLIDE_ANGLE (radius x sin of that angle, 3.5 cm), so resting there still counts as standing.
 */
/** Extra width of the footing column beyond the no-slide strip, in metres. */
const FOOTING_MARGIN = 0.015;
const FOOTING_RADIUS = CHARACTER_RADIUS * Math.sin(MIN_SLIDE_ANGLE) + FOOTING_MARGIN;

/** Farthest the Character's centre gets from the Stage centre on x or z: the walls' inner face less its radius. */
const STAGE_EDGE_LIMIT = STAGE_HALF_SIZE - CHARACTER_RADIUS;
/** Spec 014 criterion 4: highest the centre gets, so the top of the body stops at the Stage's ceiling. */
const CEILING_CENTRE_HEIGHT = STAGE_CEILING - BODY_HEIGHT / 2;

/**
 * Spec 007a reading 12: the walls are solid at any height, also above their drawn top, which a high jump can clear.
 * Below the top the wall itself already stops the Character short of this limit, so there it changes nothing.
 */
function keepInsideStage(p: Vec3): Vec3 {
  const clamp = (v: number): number => Math.min(STAGE_EDGE_LIMIT, Math.max(-STAGE_EDGE_LIMIT, v));
  return { x: clamp(p.x), y: Math.min(CEILING_CENTRE_HEIGHT, p.y), z: clamp(p.z) };
}

export class Simulation {
  private readonly stage: StageWorld;
  private horizontal: Vec2 = { x: 0, z: 0 };
  private verticalSpeed = 0;
  private airJumpsLeft = AIR_JUMPS;
  private jumps = 0;
  private airJumps = 0;
  /** Seconds since the Character last stood on something, and whether it jumped since then. */
  private airTime = 0;
  private jumpedSinceGrounded = false;
  private readonly footingColumn = new RAPIER.Ball(FOOTING_RADIUS);
  private dash: DashState = INITIAL_DASH;
  private groundedNow = false;
  /** Seconds left of a knockback; while it lasts, the push sets the speed instead of the keys. */
  private knockbackLeft = 0;
  /** Spec 007c v3: the feet beam pushes during the next step (set by `thrust`, cleared after each step). */
  private thrustNow = false;
  private flight: FlightState = NOT_FLYING;
  private flightFastNow = false;
  private readonly flightStats: FlightStats | undefined;
  /** Spec 007c v4 W1: after the push, its flat speed carries on (a thrown body) until landing or a move key. */
  private coasting = false;
  /** How many times a hit has thrown the Character (spec 007c v3: a hit ends the feet beam). */
  private throwCount = 0;
  private pinnedNow = false;
  /** The collider the Character stands on (its footing), or null in the air. */
  private standingOnHandle: number | null = null;
  /** Enemy bodies: solid for the Character, but camera and slash rays pass through them. */
  private readonly enemyColliders = new Set<number>();
  private readonly startPosition: Vec3;
  /** Upward speed of each jump (ground and air), from the Character's jump height. */
  private readonly jumpSpeed: number;
  /** Spec 007c: this Character's top run speed and the acceleration that reaches it in ACCEL_TIME. */
  private readonly runSpeed: number;
  private readonly acceleration: number;
  private current: CharacterState;

  constructor(options: SimulationOptions = {}) {
    const start = options.start ?? START_POSITION;
    const feetHeight = options.start?.feetHeight ?? 0;
    const position = { x: start.x, y: feetHeight + GROUND_CENTRE_HEIGHT + SETTLE_LIFT, z: start.z };
    this.startPosition = position;
    this.jumpSpeed = options.jumpHeight === undefined ? JUMP_SPEED : Math.sqrt(2 * GRAVITY * options.jumpHeight);
    this.runSpeed = options.runSpeed ?? RUN_SPEED;
    this.acceleration = this.runSpeed / ACCEL_TIME;
    this.flightStats = options.flight;
    this.stage = createStageWorld(position);
    this.current = {
      position,
      velocity: { x: 0, y: 0, z: 0 },
      grounded: false,
      dashCharges: this.dash.charges,
      dashing: false,
      pinned: false,
      jumps: 0,
      airJumps: 0,
      inFlight: false,
      flightFast: false,
    };
  }

  get state(): CharacterState {
    return this.current;
  }

  /** The physics world, for Enemy bodies that move in the same Stage. */
  get physics(): StageWorld {
    return this.stage;
  }

  /** Marks a collider as an Enemy body: the camera and slash rays (freeDistance) ignore it. */
  addEnemyCollider(collider: RAPIER.Collider): void {
    this.enemyColliders.add(collider.handle);
  }

  removeEnemyCollider(collider: RAPIER.Collider): void {
    this.enemyColliders.delete(collider.handle);
  }

  /** Spec 006: the collider is an Enemy body (the Ninja only climbs the Stage, never another Enemy). */
  isEnemyCollider(collider: RAPIER.Collider): boolean {
    return this.enemyColliders.has(collider.handle);
  }

  /** A hit throws the Character: `push` is its new velocity (m/s) for a short while, whatever keys are held. It ends a dash. */
  knockback(push: Vec3): void {
    this.throwCount += 1;
    this.thrustNow = false;
    this.coasting = false;
    this.horizontal = { x: push.x, z: push.z };
    this.verticalSpeed = push.y;
    this.knockbackLeft = KNOCKBACK_DURATION;
    this.dash = { ...this.dash, remaining: 0 };
    this.flight = endTakeOff(this.flight);
    this.groundedNow = false;
    this.publishState();
  }

  /** How many times a hit has thrown the Character so far. */
  get throws(): number {
    return this.throwCount;
  }

  /**
   * Spec 007c v3 reading 3: the feet beam's push for the next step. The Character moves at `velocity` (m/s) with no
   * gravity, and the move keys, jump and dash do nothing (their presses are dropped). Combat calls this every step
   * while the beam fires; with no call, the Character falls as after a jump. Jumps are neither used nor given back.
   */
  thrust(velocity: Vec3): void {
    this.horizontal = { x: velocity.x, z: velocity.z };
    this.verticalSpeed = velocity.y;
    this.thrustNow = true;
    this.dash = { ...this.dash, remaining: 0 };
    this.flight = endTakeOff(this.flight);
    this.groundedNow = false;
    this.publishState();
  }

  /** Spec 015a behaviour 3: a strike plants his feet, out of a run or a dash too. A hit or a push that throws him goes on. */
  standStill(): void {
    if (this.thrown) return;
    this.horizontal = { x: 0, z: 0 };
    this.coasting = false;
    this.dash = { ...this.dash, remaining: 0 };
    this.publishState();
  }

  /** A knockback or the feet beam's push sets the speed: the keys, jump and dash wait. */
  private get thrown(): boolean {
    return this.knockbackLeft > 0 || this.thrustNow;
  }

  /** Spec 005 item 9: holds the Character still where it is (no keys, no gravity, no speed) until `unpin`. */
  pin(): void {
    this.pinnedNow = true;
    this.horizontal = { x: 0, z: 0 };
    this.verticalSpeed = 0;
    this.knockbackLeft = 0;
    this.thrustNow = false;
    this.coasting = false;
    this.dash = { ...this.dash, remaining: 0 };
    this.publishState();
  }

  /** It stands on this collider (spec 005 item 12: a Brute carries a Character standing on its head). */
  isStandingOn(collider: RAPIER.Collider): boolean {
    return this.groundedNow && this.standingOnHandle === collider.handle;
  }

  /**
   * Spec 005 item 12: moves the Character by `delta` with the body carrying it, like a moving platform. The carrier
   * itself is ignored (it moves the same way right after); anything else still stops the Character. Returns the
   * move the Character really made.
   */
  carry(delta: Vec3, carrier: RAPIER.Collider): Vec3 {
    const { controller, characterCollider, body, world } = this.stage;
    controller.computeColliderMovement(characterCollider, delta, undefined, undefined, (other) => other.handle !== carrier.handle);
    const move = controller.computedMovement();
    const from = body.translation();
    body.setTranslation({ x: from.x + move.x, y: from.y + move.y, z: from.z + move.z }, true);
    syncCollisionLookup(world);
    this.publishState();
    return { x: move.x, y: move.y, z: move.z };
  }

  unpin(): void {
    this.pinnedNow = false;
    this.publishState();
  }

  /**
   * Spec 007a-4: puts the Character with its centre over x, z (metres) and its feet at `feet` (metres), at once and
   * standing still: no speed, no knockback, no dash under way (reading 4). Dash charges and jumps are kept; it falls
   * from there as in play.
   */
  place(x: number, z: number, feet: number): void {
    this.stage.body.setTranslation({ x, y: feet + GROUND_CENTRE_HEIGHT + SETTLE_LIFT, z }, true);
    syncCollisionLookup(this.stage.world);
    this.horizontal = { x: 0, z: 0 };
    this.verticalSpeed = 0;
    this.knockbackLeft = 0;
    this.thrustNow = false;
    this.coasting = false;
    this.dash = { ...this.dash, remaining: 0 };
    this.groundedNow = false;
    this.standingOnHandle = null;
    this.publishState();
  }

  /** Back to the start after Run over: still, on the ground, every jump and dash charge back. */
  respawn(): void {
    this.stage.body.setTranslation(this.startPosition, true);
    syncCollisionLookup(this.stage.world);
    this.horizontal = { x: 0, z: 0 };
    this.verticalSpeed = 0;
    this.airJumpsLeft = AIR_JUMPS;
    this.airTime = 0;
    this.jumpedSinceGrounded = false;
    this.dash = INITIAL_DASH;
    this.knockbackLeft = 0;
    this.thrustNow = false;
    this.coasting = false;
    this.groundedNow = false;
    this.pinnedNow = false;
    this.flight = NOT_FLYING;
    this.flightFastNow = false;
    this.publishState();
  }

  /**
   * How far a straight line can go from `from` along the unit vector `direction` before it hits the
   * ground, an edge wall or an obstacle, up to `maxDistance`. The Character itself is ignored.
   */
  freeDistance(from: Vec3, direction: Vec3, maxDistance: number): number {
    const ray = new RAPIER.Ray(from, direction);
    const hit = this.stage.world.castRay(
      ray,
      maxDistance,
      true,
      undefined,
      undefined,
      this.stage.characterCollider,
      undefined,
      (collider) => !this.enemyColliders.has(collider.handle),
    );
    return hit ? hit.timeOfImpact : maxDistance;
  }

  /** Advances the game by `dt` seconds. The render loop and the tests both call this with a fixed `dt`. */
  step(input: SimInput, dt: number): void {
    if (this.pinnedNow) return;
    const wasGrounded = this.current.grounded;
    this.toggleFlight(input, wasGrounded);
    this.applyDash(input);
    this.updateHorizontalVelocity(input, wasGrounded, dt);
    this.updateVerticalVelocity(input, wasGrounded, dt);
    this.moveCharacter(dt);
    this.dash = tickDash(this.dash, dt);
    this.knockbackLeft = Math.max(0, this.knockbackLeft - dt);
    this.coasting = this.thrustNow || this.coasting;
    this.thrustNow = false;
    if (!isDashing(this.dash) && this.current.dashing) this.endDash(input);
    this.publishState();
  }

  /** Spec 014: F starts or stops Flight, for a Character that can fly. Starting it ends a dash under way. */
  private toggleFlight(input: SimInput, wasGrounded: boolean): void {
    if (!input.flight || !this.flightStats) return;
    this.flight = toggleFlight(this.flight, this.flightStats, wasGrounded);
    this.flightFastNow = false;
    if (this.flight.on) this.dash = { ...this.dash, remaining: 0 };
  }

  private applyDash(input: SimInput): void {
    if (!input.dash || this.thrown || this.flight.on) return; // reading 4: no Dash in Flight
    const wanted = inputDirection(input);
    const heading = isMoving(this.horizontal) ? normalizeVec2(this.horizontal) : cameraForward(input.yaw);
    const direction = wanted.x !== 0 || wanted.z !== 0 ? wanted : heading;
    this.dash = tryStartDash(this.dash, direction);
  }

  private updateHorizontalVelocity(input: SimInput, wasGrounded: boolean, dt: number): void {
    if (this.thrown) return;
    if (this.flight.on && this.flightStats) {
      this.fly(input, this.flightStats, dt);
      return;
    }
    if (isDashing(this.dash)) {
      this.horizontal = scaleVec2(this.dash.direction, this.runSpeed * DASH_MULTIPLIER);
      this.coasting = false;
      return;
    }
    const wanted = inputDirection(input);
    if (wasGrounded || wanted.x !== 0 || wanted.z !== 0) this.coasting = false;
    if (this.coasting) return;
    const target = scaleVec2(wanted, this.runSpeed);
    this.horizontal = approachVelocity(this.horizontal, target, dt, this.acceleration);
  }

  private updateVerticalVelocity(input: SimInput, wasGrounded: boolean, dt: number): void {
    this.trackAirTime(wasGrounded, dt);
    // Spec 014: in Flight, Space goes up (no jump) and Flight sets the height speed (fly), so gravity does not pull.
    if (this.flight.on && !this.thrown) return;
    if (input.jump && !this.thrown) this.tryJump(wasGrounded); // no jumping out of a knockback or a push
    // Spec 007c v3 reading 3: gravity does not pull while the feet beam pushes.
    if (this.thrustNow) return;
    // Resting on the ground: no downward push (it makes Rapier's slide lose horizontal movement).
    if (wasGrounded && this.verticalSpeed <= 0) this.verticalSpeed = 0;
    else this.verticalSpeed -= GRAVITY * dt;
  }

  /**
   * Spec 014: one step of Flight. Flight takes over from a push's speed (a hit, the feet beam, a jump), so he glides to a
   * stop and hovers (readings 3 and 6); he neither coasts on nor falls.
   */
  private fly(input: SimInput, stats: FlightStats, dt: number): void {
    const keys = { wanted: flightDirection(input), up: input.up, down: input.down, fast: input.fast };
    const { velocity, flight } = flightMove(this.flight, stats, keys, { ...this.horizontal, y: this.verticalSpeed }, dt);
    this.horizontal = { x: velocity.x, z: velocity.z };
    // On the ground no downward speed, as for the run: it makes Rapier's slide lose horizontal movement.
    this.verticalSpeed = this.current.grounded ? Math.max(0, velocity.y) : velocity.y;
    this.flight = flight;
    this.flightFastNow = isFastFlight(keys);
    this.coasting = false;
  }

  private trackAirTime(wasGrounded: boolean, dt: number): void {
    if (wasGrounded) {
      this.airJumpsLeft = AIR_JUMPS;
      this.airTime = 0;
      this.jumpedSinceGrounded = false;
    } else {
      this.airTime += dt;
    }
  }

  /**
   * A ground jump, or one of the air jumps (spec 002): each is a fresh kick of the same strength.
   * Just after running off an edge (the grace window, spec 002 v2) a press still counts as a ground jump.
   */
  private tryJump(wasGrounded: boolean): void {
    const inGraceWindow = !this.jumpedSinceGrounded && this.airTime <= EDGE_GRACE_TIME;
    if (wasGrounded || inGraceWindow) {
      this.verticalSpeed = this.jumpSpeed;
      this.jumpedSinceGrounded = true;
      this.jumps += 1;
    } else if (this.airJumpsLeft > 0) {
      this.verticalSpeed = this.jumpSpeed;
      this.airJumpsLeft -= 1;
      this.jumps += 1;
      this.airJumps += 1;
    }
  }

  private moveCharacter(dt: number): void {
    const { controller } = this.stage;
    const desired = { x: this.horizontal.x * dt, y: this.verticalSpeed * dt, z: this.horizontal.z * dt };
    const first = this.computeMove(desired);
    // One rule for a blocked move, not both: the second would push him 2 cm off the wall the first just took him along.
    const inFlight = this.flight.on && !this.thrown;
    const free = inFlight ? this.slideAlongTouch(desired, first) : this.slideOffSteepContact(desired, first);
    const move = this.knockbackOutFromUnder(desired, free);

    const from = this.stage.body.translation();
    const next = keepInsideStage({ x: from.x + move.x, y: from.y + move.y, z: from.z + move.z });
    this.stage.body.setTranslation(next, true);
    syncCollisionLookup(this.stage.world);
    // Rapier also calls a contact with a box's top edge "grounded" when the capsule's rounded bottom
    // rests on it from the side; only count it when the middle of the Character is (about) over the surface.
    const footing = this.footing();
    const grounded = controller.computedGrounded() && footing !== null;
    this.standingOnHandle = grounded ? footing : null;

    this.horizontal = this.dropBlockedVelocity(desired, move, dt);
    if (grounded && this.verticalSpeed <= 0) this.verticalSpeed = 0;
    // Bumped a ceiling: most of the upward move was blocked. (Equal moves can differ by float rounding,
    // so a tiny difference must not count; that used to stop jumps against a wall.) A knockback holds
    // its lift until it is free: after a pin the Brute is still overhead for the first steps of the
    // push, and the push must lift the Character as any shockwave does (spec 005 item 9).
    const bumped = this.verticalSpeed > 0 && move.y < desired.y * BLOCKED_FRACTION;
    if (bumped) this.verticalSpeed = this.knockbackLeft > 0 ? this.verticalSpeed + GRAVITY * dt : 0;
    if (next.y >= CEILING_CENTRE_HEIGHT && this.verticalSpeed > 0) this.verticalSpeed = 0; // at the Stage's ceiling
    this.groundedNow = grounded;
  }

  /**
   * Verify run 3: after a pin the Brute still rests on the Character's head. On some angles the push's lift runs
   * into the Brute's rounded underside and Rapier blocks the whole move, sideways too, which then cost the push all
   * its speed. While a knockback lasts, a move whose rise is blocked is tried again flat, so the Character slides
   * out from under; the lift is held until it is free (see `moveCharacter`).
   */
  private knockbackOutFromUnder(desired: Vec3, move: Vec3): Vec3 {
    if (this.knockbackLeft <= 0 || desired.y <= 0 || move.y >= desired.y * BLOCKED_FRACTION) return move;
    const wantedFlat = Math.hypot(desired.x, desired.z);
    if (Math.hypot(move.x, move.z) >= wantedFlat * BLOCKED_FRACTION) return move;
    return this.computeMove({ x: desired.x, y: 0, z: desired.z });
  }

  /** The move the controller allows; the bodies in `passable` do not stop it. */
  private computeMove(desired: Vec3, passable: ReadonlyMap<number, unknown> = NO_BODIES): Vec3 {
    const { controller, characterCollider } = this.stage;
    const isSolid = passable.size > 0 ? (other: RAPIER.Collider): boolean => !passable.has(other.handle) : undefined;
    controller.computeColliderMovement(characterCollider, desired, undefined, undefined, isSolid);
    const move = controller.computedMovement();
    return { x: move.x, y: move.y, z: move.z };
  }

  /**
   * Spec 014, verify rounds 1 and 2: the engine keeps a gap to every body. Where he stands at that gap or nearer, rounding can
   * make a move that only runs along the body count as running into it, and the engine then blocks the whole move, in every
   * step. So in Flight a blocked move is made again the longest way past the bodies against him, with those bodies left out:
   * that way cannot enter them. It goes straight and stops at any other body; sliding off that one could turn him into a body
   * that is left out. A body that is already in his (the Brute's own hop can put it there) does not hold him either.
   * Without Flight nothing changes.
   */
  private slideAlongTouch(desired: Vec3, move: Vec3): Vec3 {
    if (lengthOf(move) >= lengthOf(desired) * BLOCKED_FRACTION) return move;
    const against = this.bodiesAgainstHim();
    const way = longestWayPast(desired, [...against.values()]);
    if (lengthOf(move) >= lengthOf(way) * BLOCKED_FRACTION) return move;
    const { controller } = this.stage;
    controller.setSlideEnabled(false);
    const again = this.computeMove(way, against);
    controller.setSlideEnabled(true);
    return again;
  }

  /** The bodies that touch his or are already in it, by collider handle. */
  private bodiesAgainstHim(): ReadonlyMap<number, BodyAgainstHim> {
    const { world, characterCollider } = this.stage;
    const against = new Map<number, BodyAgainstHim>();
    world.forEachCollider((other) => {
      if (other.handle === characterCollider.handle) return;
      const contact = characterCollider.contactCollider(other, TOUCH_REACH);
      if (!contact) return;
      const { x, y, z } = contact.normal2;
      against.set(other.handle, { normal: { x, y, z }, room: Math.max(0, contact.distance) });
    });
    return against;
  }

  /**
   * Rapier stops, and does not slide, a straight-down move against a contact steeper than the climb
   * angle (the rounded side of a Brute's head). With the middle past the edge the footing check says
   * "in the air", so the Character would hang there for good. When most of a fall is blocked, move
   * along the contact instead: the blocked part of the move is dropped, so the Character slides off.
   */
  private slideOffSteepContact(desired: Vec3, move: Vec3): Vec3 {
    if (desired.y >= 0 || move.y < desired.y * BLOCKED_FRACTION) return move;
    const normal = this.steepestContactNormal();
    if (!normal) return move;
    const into = dot(desired, normal);
    if (into >= 0) return move;
    // Along the surface, lifted a hair off it: a move exactly along it still counts as blocked.
    const lift = SLIDE_CLEARANCE - into;
    const along = { x: desired.x + lift * normal.x, y: desired.y + lift * normal.y, z: desired.z + lift * normal.z };
    return this.computeMove(along);
  }

  /** The contact normal (pointing up, away from the surface) of the last move's steepest contact, if any. */
  private steepestContactNormal(): Vec3 | null {
    const { controller } = this.stage;
    let best: Vec3 | null = null;
    for (let i = 0; i < controller.numComputedCollisions(); i++) {
      const hit = controller.computedCollision(i);
      if (!hit) continue;
      const sign = hit.normal1.y < 0 ? -1 : 1;
      const n = { x: hit.normal1.x * sign, y: hit.normal1.y * sign, z: hit.normal1.z * sign };
      if (Math.hypot(n.x, n.z) < 1e-3) continue;
      if (!best || n.y < best.y) best = n;
    }
    return best;
  }

  /**
   * Whether the Character's middle is over something to stand on: a thin column cast straight down
   * from the centre. Resting on an edge with the middle past it does not count, so the Character
   * slides off. The column is a little wider than the strip of edge too flat to slide off.
   */
  private footing(): number | null {
    const centre = this.stage.body.translation();
    const hit = this.stage.world.castShape(
      centre,
      NO_ROTATION,
      DOWN,
      this.footingColumn,
      0,
      BODY_HEIGHT / 2 - FOOTING_RADIUS + FOOTING_PROBE,
      true,
      undefined,
      undefined,
      this.stage.characterCollider,
    );
    return hit ? hit.collider.handle : null;
  }

  /** Keeps the wanted speed on each axis unless a wall blocked most of it, so pushing into a wall leaves no stored speed. */
  private dropBlockedVelocity(desired: Vec3, move: Vec3, dt: number): Vec2 {
    const keep = (wanted: number, got: number, speed: number): number =>
      Math.abs(got) < Math.abs(wanted) * BLOCKED_FRACTION ? got / dt : speed;
    return { x: keep(desired.x, move.x, this.horizontal.x), z: keep(desired.z, move.z, this.horizontal.z) };
  }

  private endDash(input: SimInput): void {
    const want = inputDirection(input);
    const keepDirection = want.x !== 0 || want.z !== 0 ? want : normalizeVec2(this.horizontal);
    const speed = Math.min(speedOf(this.horizontal), this.runSpeed);
    this.horizontal = scaleVec2(keepDirection, speed);
  }

  private publishState(): void {
    const position = this.stage.body.translation();
    this.current = {
      position: { x: position.x, y: position.y, z: position.z },
      velocity: { x: this.horizontal.x, y: this.verticalSpeed, z: this.horizontal.z },
      grounded: this.groundedNow,
      dashCharges: this.dash.charges,
      dashing: isDashing(this.dash),
      pinned: this.pinnedNow,
      jumps: this.jumps,
      airJumps: this.airJumps,
      inFlight: this.flight.on,
      flightFast: this.flight.on && this.flightFastNow,
    };
  }
}

export async function createSimulation(options: SimulationOptions = {}): Promise<Simulation> {
  await initPhysics();
  return new Simulation(options);
}
