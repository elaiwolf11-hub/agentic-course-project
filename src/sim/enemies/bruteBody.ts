/**
 * Spec 004: the Brute's body in the Stage. A kinematic capsule with its own character controller in the
 * same physics world as the Character. The two bodies are solid for each other, but walking into the Character
 * never counts as "blocked" (that would make it jump at the player).
 */
import RAPIER from "@dimforge/rapier3d-compat";
import { CONTROLLER_OFFSET, MIN_SLIDE_ANGLE } from "../config";
import type { Vec3 } from "../attacks";
import type { Vec2 } from "../movement";
import type { Simulation } from "../simulation";
import { syncCollisionLookup } from "../world";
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
/** If it got less than this share of the wanted horizontal move along its line, it walked into something. */
const BLOCKED_PROGRESS = 0.9;
/** Its upward move cut to less than this share of the wanted one: it bumped its head. */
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

  /** It walked into something on the last step. */
  get blocked(): boolean {
    return this.blockedNow;
  }

  /** Moves the Brute for `dt` seconds. `landed` is true on the step it comes down from its own jump. */
  step(intent: BodyIntent, dt: number): { landed: boolean } {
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
    return { landed: this.trackLanding(dt) };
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
    const move = this.computeMove(desired, true);
    const from = this.body.translation();
    this.body.setTranslation({ x: from.x + move.x, y: from.y + move.y, z: from.z + move.z }, true);
    syncCollisionLookup(this.sim.physics.world);
    this.groundedNow = this.controller.computedGrounded();
    return move;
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
