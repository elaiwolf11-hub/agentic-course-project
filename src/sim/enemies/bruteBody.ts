/**
 * Spec 004: the Brute's body in the Stage. A kinematic capsule with its own character controller in the
 * same physics world as the Character. It is solid for the Character, but it ignores the Character when it
 * moves, so walking into the Character never counts as "blocked" (that would make it jump at the player).
 */
import RAPIER from "@dimforge/rapier3d-compat";
import { CONTROLLER_OFFSET, MIN_SLIDE_ANGLE } from "../config";
import type { Vec3 } from "../attacks";
import type { Vec2 } from "../movement";
import type { Simulation } from "../simulation";
import { BRUTE, BRUTE_TUNING } from "./bruteTuning";

export interface BodyIntent {
  /** Unit direction to walk in, or zero. */
  readonly move: Vec2;
  /** Jump now (only works on the ground). */
  readonly jump: boolean;
}

const JUMP_SPEED = Math.sqrt(2 * BRUTE_TUNING.jumpGravity * BRUTE_TUNING.jumpHeight);
/** A landing only counts after its own jump and at least this long in the air (ground contact flickers at box edges). */
const MIN_AIR_TIME_FOR_LANDING = 0.15;
/** If it got less than this share of the wanted horizontal move, it walked into something. */
const BLOCKED_FRACTION = 0.5;
const SETTLE_LIFT = 0.02;
const MOVE_EPSILON = 1e-6;

export class BruteBody {
  private readonly body: RAPIER.RigidBody;
  private readonly collider: RAPIER.Collider;
  private readonly controller: RAPIER.KinematicCharacterController;
  private verticalSpeed = 0;
  private groundedNow = false;
  private blockedNow = false;
  private jumped = false;
  private airTime = 0;

  constructor(
    private readonly sim: Simulation,
    spawn: Vec2,
  ) {
    const { world } = sim.physics;
    this.body = world.createRigidBody(
      RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(spawn.x, BRUTE.height / 2 + SETTLE_LIFT, spawn.z),
    );
    const halfSegment = BRUTE.height / 2 - BRUTE.radius;
    this.collider = world.createCollider(RAPIER.ColliderDesc.capsule(halfSegment, BRUTE.radius), this.body);
    this.controller = world.createCharacterController(CONTROLLER_OFFSET);
    this.controller.setUp({ x: 0, y: 1, z: 0 });
    this.controller.setSlideEnabled(true);
    this.controller.setMinSlopeSlideAngle(MIN_SLIDE_ANGLE);
    world.propagateModifiedBodyPositionsToColliders();
    sim.addEnemyCollider(this.collider);
  }

  /** Centre of the capsule. */
  get position(): Vec3 {
    const p = this.body.translation();
    return { x: p.x, y: p.y, z: p.z };
  }

  get grounded(): boolean {
    return this.groundedNow;
  }

  /** It walked into something on the last step. */
  get blocked(): boolean {
    return this.blockedNow;
  }

  /** Moves the Brute for `dt` seconds. `landed` is true on the step it comes down from its own jump. */
  step(intent: BodyIntent, dt: number): { landed: boolean } {
    this.updateVerticalSpeed(intent.jump, dt);
    const speed = BRUTE.speed;
    const desired = { x: intent.move.x * speed * dt, y: this.verticalSpeed * dt, z: intent.move.z * speed * dt };
    const move = this.moveBody(desired);

    const wanted = Math.hypot(desired.x, desired.z);
    this.blockedNow = wanted > MOVE_EPSILON && Math.hypot(move.x, move.z) < wanted * BLOCKED_FRACTION;
    // Bumped something above: stop going up.
    if (this.verticalSpeed > 0 && move.y < desired.y * BLOCKED_FRACTION) this.verticalSpeed = 0;
    return { landed: this.trackLanding(dt) };
  }

  /** Takes the Brute out of the Stage (defeat, Del, Run over). */
  dispose(): void {
    const { world } = this.sim.physics;
    this.sim.removeEnemyCollider(this.collider);
    world.removeCharacterController(this.controller);
    world.removeRigidBody(this.body);
  }

  private updateVerticalSpeed(jump: boolean, dt: number): void {
    if (jump && this.groundedNow) {
      this.verticalSpeed = JUMP_SPEED;
      this.jumped = true;
      this.airTime = 0;
    } else if (this.groundedNow && this.verticalSpeed <= 0) {
      this.verticalSpeed = 0;
    } else {
      this.verticalSpeed -= BRUTE_TUNING.jumpGravity * dt;
    }
  }

  private moveBody(desired: Vec3): Vec3 {
    const { world, characterCollider } = this.sim.physics;
    this.controller.computeColliderMovement(
      this.collider,
      desired,
      undefined,
      undefined,
      (other) => other.handle !== characterCollider.handle,
    );
    const move = this.controller.computedMovement();
    const from = this.body.translation();
    this.body.setTranslation({ x: from.x + move.x, y: from.y + move.y, z: from.z + move.z }, true);
    world.propagateModifiedBodyPositionsToColliders();
    this.groundedNow = this.controller.computedGrounded();
    return { x: move.x, y: move.y, z: move.z };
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
