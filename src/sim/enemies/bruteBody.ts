/**
 * Spec 004: the Brute's body in the Stage. A kinematic capsule with its own character controller in the
 * same physics world as the Character. The two bodies are solid for each other, but walking into the Character
 * never counts as "blocked" (that would make it jump at the player).
 */
import RAPIER from "@dimforge/rapier3d-compat";
import { BODY_HEIGHT, CONTROLLER_OFFSET, MIN_SLIDE_ANGLE } from "../config";
import type { Vec3 } from "../attacks";
import type { Vec2 } from "../movement";
import type { Simulation } from "../simulation";
import { syncCollisionLookup } from "../world";
import { BRUTE, BRUTE_TUNING } from "./bruteTuning";
import { KNOCK_LIFT, advanceKnock, knockMove, startKnock, type KnockState } from "./knock";

export interface BodyIntent {
  /** Unit direction to walk in, or zero. */
  readonly move: Vec2;
  /** Jump now (only works on the ground). */
  readonly jump: boolean;
  /** Spec 005: leap now with this launch velocity (only works on the ground); it flies it out without steering. */
  readonly leap?: Vec3 | null;
}

export interface BodyStepResult {
  /** It came down from its own jump or leap this step (on the ground or a box top). */
  readonly landed: boolean;
  /** Its leap came down on the Character this step: it stopped on it (spec 005 item 9). */
  readonly landedOnCharacter: boolean;
  /** Its leap first touched the side of a standing Character this step: a shockwave hit, not a pin (spec 005 v1.4). */
  readonly sideHit?: boolean;
}

const JUMP_SPEED = Math.sqrt(2 * BRUTE_TUNING.jumpGravity * BRUTE_TUNING.jumpHeight);
/** A landing only counts after its own jump and at least this long in the air (ground contact flickers at box edges). */
const MIN_AIR_TIME_FOR_LANDING = 0.15;
/** If it got less than this share of the wanted horizontal move along its line, it walked into something. */
const BLOCKED_PROGRESS = 0.9;
/** Its upward move cut to less than this share of the wanted one: it bumped its head. */
const BLOCKED_FRACTION = 0.5;
const SETTLE_LIFT = 0.02;
const MOVE_EPSILON = 1e-6;
/** The Character changed the leap's move by more than this (metres): the leap came down on it. */
const CHARACTER_CONTACT = 1e-4;
/** How far above the Character's head the Brute's feet rest while it pins it (metres). */
const PIN_HEAD_CLEARANCE = 0.02;
/** The rise onto the head counts as done when it falls short by less than this (metres). */
const PIN_RISE_SLACK = 0.05;
/** The flight path is swept with a slightly thinner capsule, so grazing a box edge does not cancel a leap. */
const PATH_RADIUS_SHARE = 0.9;
/** Path points this close above the target height are the touchdown itself and are not checked. */
const PATH_TOUCHDOWN_SLACK = 0.2;
/** Sweep the path in chunks of this many steps (a sweep covers its whole chunk). */
const PATH_CHUNK = 4;
const NO_ROTATION = { x: 0, y: 0, z: 0, w: 1 } as const;
/** How far down it checks what holds it up, in metres. */
const SUPPORT_PROBE = 0.05;
/** Wedged so tightly on the Character that every level way off is closed, it rises this much (metres) in that step. */
const STEP_OFF_LIFT = 0.05;
/** Its centre this far (metres, flat) past the edge that holds it up means it hangs on that rim. */
const RIM_OVERHANG = 0.01;
/**
 * After a pin it only drops straight down until it stands somewhere (the shockwave throws the Character clear).
 * Still on the Character after these seconds (its push was blocked by a box face), it steps off like from a walk.
 */
const PIN_DROP_GRACE = 0.1;
/** The longest the straight drop after a pin lasts, in seconds: caught on an edge, it moves on its own again. */
const PIN_DROP_MAX = 1;

export class BruteBody {
  private readonly body: RAPIER.RigidBody;
  private readonly collider: RAPIER.Collider;
  private readonly controller: RAPIER.KinematicCharacterController;
  private verticalSpeed = 0;
  private groundedNow = false;
  private blockedNow = false;
  private jumped = false;
  private airTime = 0;
  /** Horizontal leap speed (m/s) while a leap is in the air, or null. */
  private leapFlight: Vec2 | null = null;
  /** After its last move it rested on the Character (spec 005 item 2: it gets pushed off). */
  private onCharacterNow = false;
  /** Moving off the Character: it keeps going sideways until it stands on something else. */
  private steppingOff = false;
  /** Its leap ended on the Character (a pin): it then drops straight down where it is, no step-off (spec 005 item 9). */
  private droppingFromPin = false;
  private pinDropLeft = 0;
  /** This leap already touched the Character while it was in the air: it can no longer pin it (spec 005 notes: Pin). */
  private pinMissed = false;
  /** Spec 007a: the knock-away push while it lasts, or null. */
  private knockNow: KnockState | null = null;
  private readonly pathShape = new RAPIER.Capsule(BRUTE.height / 2 - BRUTE.radius, BRUTE.radius * PATH_RADIUS_SHARE);

  /** `feetHeight`: where its feet start (default the ground; tests put it on a box top). */
  constructor(
    private readonly sim: Simulation,
    spawn: Vec2,
    feetHeight = 0,
  ) {
    const { world } = sim.physics;
    const y = feetHeight + BRUTE.height / 2 + SETTLE_LIFT;
    this.body = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(spawn.x, y, spawn.z));
    const halfSegment = BRUTE.height / 2 - BRUTE.radius;
    this.collider = world.createCollider(RAPIER.ColliderDesc.capsule(halfSegment, BRUTE.radius), this.body);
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

  /**
   * Standing on something. While it rises against a box face the controller can report ground contact for a
   * step; a rising Brute is never on the ground, so it cannot jump again in mid-air.
   */
  get grounded(): boolean {
    return this.groundedNow && this.verticalSpeed <= 0;
  }

  /**
   * Spec 005 item 2: resting on the Character is no attack. It moves off sideways at walking speed, away from the
   * Character, or across or along the box face if that way is closed, and drops beside it. No jump, no landing ring.
   */
  private stepOff(dt: number): boolean {
    this.updateVerticalSpeed(false, dt);
    const step = BRUTE.speed * dt;
    const ways = this.offDirections();
    const firstFree = (lift: number): Vec2 | undefined =>
      ways.find((d) => {
        const move = this.computeMove({ x: d.x * step, y: lift, z: d.z * step }, true);
        return move.x * d.x + move.z * d.z >= step * BLOCKED_FRACTION;
      });
    const level = firstFree(0);
    const lifted = level ? undefined : firstFree(STEP_OFF_LIFT);
    const dir = level ?? lifted ?? { x: 0, z: 0 };
    this.moveBody({ x: dir.x * step, y: lifted ? STEP_OFF_LIFT : this.verticalSpeed * dt, z: dir.z * step });
    this.blockedNow = false;
    this.jumped = false;
    return this.trackLanding(dt);
  }

  /** Away from the Character flat, then the two ways across, then the two ways along a box face beside it. */
  private offDirections(): Vec2[] {
    const me = this.body.translation();
    const them = this.sim.state.position;
    const dx = me.x - them.x;
    const dz = me.z - them.z;
    const length = Math.hypot(dx, dz);
    const away = length > MOVE_EPSILON ? { x: dx / length, z: dz / length } : { x: 1, z: 0 };
    return [away, { x: -away.z, z: away.x }, { x: away.z, z: -away.x }, ...this.alongFace(away)];
  }

  /**
   * Wedged between the Character and a box, every way measured from the Character runs a little into one of them; the
   * way straight along the face does not. Both ways along it, the one more away from the Character first.
   */
  private alongFace(away: Vec2): Vec2[] {
    const me = this.body.translation();
    const face = this.nearestSolid(me);
    if (!face) return [];
    const out = { x: me.x - face.x, z: me.z - face.z };
    const length = Math.hypot(out.x, out.z);
    if (length <= MOVE_EPSILON) return [];
    const along = { x: -out.z / length, z: out.x / length };
    const back = { x: -along.x, z: -along.z };
    return along.x * away.x + along.z * away.z >= 0 ? [along, back] : [back, along];
  }

  /** The point of the Stage (ground, boxes, walls; no bodies) nearest to `p`, or null. */
  private nearestSolid(p: Vec3): Vec3 | null {
    return this.sim.physics.world.projectPoint(p, true, RAPIER.QueryFilterFlags.ONLY_FIXED)?.point ?? null;
  }

  /**
   * What holds it up after a move. The controller can call it grounded beside the Character's rounded head with
   * nothing under it (it would hover there): only something that stops a short probe down counts. `onCharacterNow`:
   * the Character is what holds it up (without the Character in the way the probe would go elsewhere).
   */
  private settleSupport(controllerGrounded: boolean): void {
    if (!controllerGrounded) {
      this.groundedNow = false;
      this.onCharacterNow = false;
      return;
    }
    const probe = { x: 0, y: -SUPPORT_PROBE, z: 0 };
    const through = this.computeMove(probe, false);
    const solid = this.computeMove(probe, true);
    const supported = solid.y > -SUPPORT_PROBE + CHARACTER_CONTACT;
    this.groundedNow = supported;
    this.onCharacterNow = supported && Math.hypot(through.x - solid.x, through.y - solid.y, through.z - solid.z) > CHARACTER_CONTACT;
  }

  /** It walked into something on the last step. */
  get blocked(): boolean {
    return this.blockedNow;
  }

  /** The Character stands on its head. */
  get carriesCharacter(): boolean {
    return this.sim.isStandingOn(this.collider);
  }

  /**
   * Spec 005 v1.11: the flat way off the rim it rests on (its centre is past the edge, only its rounded bottom still
   * holds), or null when it stands on a flat top or on no box at all.
   */
  get offRim(): Vec2 | null {
    if (!this.grounded) return null;
    const p = this.body.translation();
    const bottom = { x: p.x, y: p.y - BRUTE.height / 2 + BRUTE.radius, z: p.z }; // the centre of its rounded bottom
    const nearest = this.nearestSolid(bottom);
    if (!nearest || nearest.y >= bottom.y) return null;
    const out = { x: p.x - nearest.x, z: p.z - nearest.z };
    const length = Math.hypot(out.x, out.z);
    return length > RIM_OVERHANG ? { x: out.x / length, z: out.z / length } : null;
  }

  /** In the air on a leap. */
  get leaping(): boolean {
    return this.leapFlight !== null;
  }

  /** Spec 007a reading 5: pushed by the knock-away, from the knock until it stands again after the push. */
  get knocked(): boolean {
    return this.knockNow !== null;
  }

  /** Spec 007a: the knock-away pushes it along `direction` (flat) for `distance` m; a leap, step-off or pin drop ends. */
  knock(direction: Vec2, distance: number, lift = KNOCK_LIFT): void {
    this.knockNow = startKnock(direction, distance);
    this.leapFlight = null;
    this.steppingOff = false;
    this.droppingFromPin = false;
    this.blockedNow = false;
    this.verticalSpeed = lift; // spec 007d: a body hit sets its own upward start
    this.jumped = false; // not its own jump: coming down from a push is no landing (no shockwave)
  }

  /**
   * Spec 007a-2 criterion 2: a stun ends its own move. A leap stops where it is and it falls straight down under
   * gravity; coming down is no landing of its own (no shockwave).
   */
  stopOwnMove(): void {
    this.leapFlight = null;
    this.jumped = false;
    this.verticalSpeed = Math.min(this.verticalSpeed, 0);
  }

  /** One pushed step through its controller (the Character solid): its own gravity, no steering, no landing. */
  private flyKnocked(knock: KnockState, dt: number): BodyStepResult {
    this.updateVerticalSpeed(false, dt);
    const push = knockMove(knock, dt);
    const desired = { x: push.x, y: this.verticalSpeed * dt, z: push.z };
    const move = this.moveBody(desired);
    if (this.verticalSpeed > 0 && move.y < desired.y * BLOCKED_FRACTION) this.verticalSpeed = 0;
    if (this.groundedNow && this.verticalSpeed <= 0) this.verticalSpeed = 0;
    this.knockNow = advanceKnock(knock, dt, this.grounded);
    return { landed: false, landedOnCharacter: false };
  }

  /** Moves the Brute for `dt` seconds. `landed` is true on the step it comes down from its own jump or leap. */
  step(intent: BodyIntent, dt: number): BodyStepResult {
    if (this.knockNow) return this.flyKnocked(this.knockNow, dt);
    if (intent.leap && this.grounded) this.launch(intent.leap);
    else if (this.leapFlight) this.verticalSpeed -= BRUTE_TUNING.jumpGravity * dt;
    if (this.leapFlight) return this.fly(this.leapFlight, dt);
    return { landed: this.walk(intent, dt), landedOnCharacter: false };
  }

  /**
   * Spec 005 item 6: whether the Brute capsule can fly the leap path (feet spots, from take-off) without touching a
   * box, a platform or a wall. The touchdown end (past the peak, within PATH_TOUCHDOWN_SLACK of the target height)
   * and the Character are not checked; the climb always is.
   */
  leapPathClear(path: readonly Vec3[], targetFeetY: number): boolean {
    const { world, characterCollider } = this.sim.physics;
    const lift = BRUTE.height / 2;
    const notCharacter = (other: RAPIER.Collider): boolean => other.handle !== characterCollider.handle;
    const peak = path.reduce((best, q, i) => (q.y > path[best].y ? i : best), 0);
    for (let i = 0; i < path.length - 1; i += PATH_CHUNK) {
      const from = path[i];
      const to = path[Math.min(i + PATH_CHUNK, path.length - 1)];
      const touchdown = i >= peak && Math.min(from.y, to.y) <= targetFeetY + PATH_TOUCHDOWN_SLACK;
      if (touchdown) continue;
      const centre = { x: from.x, y: from.y + lift, z: from.z };
      const sweep = { x: to.x - from.x, y: to.y - from.y, z: to.z - from.z };
      const hit = world.castShape(centre, NO_ROTATION, sweep, this.pathShape, 0, 1, true, undefined, undefined, this.collider, undefined, notCharacter);
      if (hit) return false;
    }
    return true;
  }

  private launch(velocity: Vec3): void {
    this.leapFlight = { x: velocity.x, z: velocity.z };
    this.pinMissed = false;
    this.verticalSpeed = velocity.y;
    this.jumped = true;
    this.airTime = 0;
  }

  /** One leap step: the held launch speed and gravity, no steering, no "blocked". Touching the Character stops it there. */
  private fly(horizontal: Vec2, dt: number): BodyStepResult {
    const desired = { x: horizontal.x * dt, y: this.verticalSpeed * dt, z: horizontal.z * dt };
    const through = this.computeMove(desired, false);
    const move = this.moveBody(desired);
    const touched = Math.hypot(move.x - through.x, move.y - through.y, move.z - through.z) > CHARACTER_CONTACT;
    if (touched && this.comesDownOnCharacter()) {
      this.endFlight();
      return { landed: false, landedOnCharacter: true };
    }
    // Touching a Character in the air (or from the side) is no pin: the Character is solid and the leap goes on.
    // The first touch of a standing Character is the leap's hit (spec 005 v1.4).
    const sideHit = touched && !this.pinMissed && this.sim.state.grounded;
    if (touched) this.pinMissed = true;
    if (this.verticalSpeed > 0 && move.y < desired.y * BLOCKED_FRACTION) this.verticalSpeed = 0;
    const landed = this.trackLanding(dt);
    if (this.groundedNow && this.verticalSpeed <= 0) this.leapFlight = null;
    return { landed, landedOnCharacter: false, sideHit };
  }

  /** A pin: falling, feet above the Character's middle, the Character standing, and no touch in the air before. */
  private comesDownOnCharacter(): boolean {
    const player = this.sim.state;
    const feetY = this.body.translation().y - BRUTE.height / 2;
    return !this.pinMissed && player.grounded && this.verticalSpeed <= 0 && feetY >= player.position.y;
  }

  /** The leap ends on the Character: it settles on top of it; that is not a landing of its own (no ring). */
  private endFlight(): void {
    this.settleOnCharacter();
    this.leapFlight = null;
    this.droppingFromPin = true;
    this.pinDropLeft = PIN_DROP_GRACE;
    this.steppingOff = false;
    this.verticalSpeed = 0;
    this.jumped = false;
    this.airTime = 0;
  }

  /**
   * Spec 005 item 9: the pinned Character is under the Brute. The touch that starts a pin can be the Brute's rounded
   * bottom on the Character's shoulder, about 1 m to the side, so the Brute first rises until its feet are on the
   * Character's head (the Character solid), then slides over it (the Character not in the way at that height).
   * If something above stops the rise short of the head, it stays where it touched, so they never overlap.
   */
  private settleOnCharacter(): void {
    const player = this.sim.state.position;
    const from = this.body.translation();
    const rise = Math.max(0, player.y + BODY_HEIGHT / 2 + PIN_HEAD_CLEARANCE + BRUTE.height / 2 - from.y);
    const up = this.computeMove({ x: 0, y: rise, z: 0 }, true);
    if (up.y < rise - PIN_RISE_SLACK) return;
    this.placeAt({ x: from.x, y: from.y + up.y, z: from.z });
    const across = this.computeMove({ x: player.x - from.x, y: 0, z: player.z - from.z }, false);
    this.placeAt({ x: from.x + across.x, y: from.y + up.y, z: from.z + across.z });
  }

  private placeAt(spot: Vec3): void {
    this.body.setTranslation(spot, true);
    syncCollisionLookup(this.sim.physics.world);
  }

  private walk(wanted: BodyIntent, dt: number): boolean {
    if (this.droppingFromPin) {
      this.pinDropLeft -= dt;
      const standsElsewhere = this.groundedNow && !this.onCharacterNow;
      const stillOnCharacter = this.pinDropLeft <= 0 && this.onCharacterNow;
      const tooLong = this.pinDropLeft <= PIN_DROP_GRACE - PIN_DROP_MAX;
      if (standsElsewhere || stillOnCharacter || tooLong) this.droppingFromPin = false;
    }
    // Coming down after a pin it only falls: no hop and no step aside, so it comes down where the Character stood.
    const intent = this.droppingFromPin ? { move: { x: 0, z: 0 }, jump: false } : wanted;
    if (this.onCharacterNow && !this.droppingFromPin) this.steppingOff = true;
    else if (this.groundedNow) this.steppingOff = false;
    if (this.steppingOff) return this.stepOff(dt);
    const wasGrounded = this.grounded;
    this.updateVerticalSpeed(intent.jump, dt);
    const speed = BRUTE.speed;
    const desired = { x: intent.move.x * speed * dt, y: this.verticalSpeed * dt, z: intent.move.z * speed * dt };
    // "Blocked" is judged as if the Character were not there, so walking into the Character never makes it jump.
    const blockedAhead = this.blockedAlongLine(desired, this.computeMove(desired, false));
    // Never a detour: rather than slide sideways along what blocks it, it only goes straight up or down this step.
    const move = this.moveBody(blockedAhead ? { x: 0, y: desired.y, z: 0 } : desired);
    // The step it comes down on cuts its move short too, so that step tells nothing new: it stays blocked only if
    // it was pressed against something in the air (then it jumps again at once), not after clearing a box top.
    const landing = !wasGrounded && this.grounded;
    this.blockedNow = landing ? this.blockedNow : blockedAhead;
    // Bumped something above: stop going up.
    if (this.verticalSpeed > 0 && move.y < desired.y * BLOCKED_FRACTION) this.verticalSpeed = 0;
    return this.trackLanding(dt);
  }

  /** It wanted to walk, but the allowed move gets less than a set share of the way along its line. */
  private blockedAlongLine(desired: Vec3, allowed: Vec3): boolean {
    const wanted = Math.hypot(desired.x, desired.z);
    if (wanted <= MOVE_EPSILON) return false;
    const progress = (allowed.x * desired.x + allowed.z * desired.z) / wanted;
    return progress < wanted * BLOCKED_PROGRESS;
  }

  /** Takes the Brute out of the Stage (defeat, Del, Run over). */
  dispose(): void {
    const { world } = this.sim.physics;
    this.sim.removeEnemyCollider(this.collider);
    world.removeCharacterController(this.controller);
    world.removeRigidBody(this.body);
    syncCollisionLookup(world);
  }

  private updateVerticalSpeed(jump: boolean, dt: number): void {
    if (jump && this.grounded) {
      this.verticalSpeed = JUMP_SPEED;
      this.jumped = true;
      this.airTime = 0;
    } else if (this.groundedNow && this.verticalSpeed <= 0) {
      this.verticalSpeed = 0;
    } else {
      this.verticalSpeed -= BRUTE_TUNING.jumpGravity * dt;
    }
  }

  /** The move the controller allows; `characterSolid` false lets it pass through the Character. */
  private computeMove(desired: Vec3, characterSolid: boolean): Vec3 {
    const { characterCollider } = this.sim.physics;
    const filter = characterSolid ? undefined : (other: RAPIER.Collider): boolean => other.handle !== characterCollider.handle;
    this.controller.computeColliderMovement(this.collider, desired, undefined, undefined, filter);
    const move = this.controller.computedMovement();
    return { x: move.x, y: move.y, z: move.z };
  }

  /** Moves the body for real: the Character is solid, so the Brute never ends up inside it. */
  private moveBody(desired: Vec3): Vec3 {
    const move = this.carriesCharacter ? this.moveWithRider(desired) : this.computeMove(desired, true);
    const from = this.body.translation();
    this.body.setTranslation({ x: from.x + move.x, y: from.y + move.y, z: from.z + move.z }, true);
    syncCollisionLookup(this.sim.physics.world);
    this.settleSupport(this.controller.computedGrounded());
    return move;
  }

  /**
   * Spec 005 item 12: a Character on its head rides along like on a moving platform. It is moved first by the
   * Brute's own move; if nothing stopped it, the Brute follows the same way. If something stopped the rider (a
   * ceiling), the rider is solid for the Brute again, so they never end up inside each other.
   */
  private moveWithRider(desired: Vec3): Vec3 {
    const own = this.computeMove(desired, false);
    const rode = this.sim.carry(own, this.collider);
    const followed = Math.hypot(rode.x - own.x, rode.y - own.y, rode.z - own.z) <= CHARACTER_CONTACT;
    return followed ? own : this.computeMove(desired, true);
  }

  private trackLanding(dt: number): boolean {
    if (!this.groundedNow || this.verticalSpeed > 0) {
      this.airTime += dt;
      return false;
    }
    this.verticalSpeed = 0;
    const landed = this.jumped && this.airTime >= MIN_AIR_TIME_FOR_LANDING;
    this.jumped = false;
    this.airTime = 0;
    return landed;
  }
}
