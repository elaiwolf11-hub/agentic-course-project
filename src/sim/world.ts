import RAPIER from "@dimforge/rapier3d-compat";
import {
  CAPSULE_HALF_SEGMENT,
  CHARACTER_RADIUS,
  CONTROLLER_OFFSET,
  MIN_SLIDE_ANGLE,
  OBSTACLES,
  PILLARS,
  STAGE_HALF_SIZE,
  WALL_HEIGHT,
  WALL_THICKNESS,
} from "./config";
import { COURSE_PLATFORMS } from "./course";

let rapierReady: Promise<void> | undefined;

/** Rapier's WebAssembly must be initialised once before any world is created. */
export function initPhysics(): Promise<void> {
  rapierReady ??= RAPIER.init();
  return rapierReady;
}

export interface StageWorld {
  readonly world: RAPIER.World;
  readonly body: RAPIER.RigidBody;
  readonly characterCollider: RAPIER.Collider;
  readonly controller: RAPIER.KinematicCharacterController;
}

function addBox(
  world: RAPIER.World,
  centre: { x: number; y: number; z: number },
  half: { x: number; y: number; z: number },
): void {
  const desc = RAPIER.ColliderDesc.cuboid(half.x, half.y, half.z).setTranslation(centre.x, centre.y, centre.z);
  world.createCollider(desc);
}

/**
 * Moves colliders to their bodies' new spots and refreshes the collision lookup that every query
 * (character controllers, casts) uses. Rapier 0.21 refreshes that lookup only in `world.step()`, so
 * `propagateModifiedBodyPositionsToColliders()` alone leaves moved bodies where they were (spec 005).
 * A step moves nothing here: gravity is zero and every body is kinematic position-based or fixed.
 * Call it after every `setTranslation`, `createRigidBody` and `removeRigidBody`.
 * It throws on a world with gravity or a dynamic body: there the extra steps would move things.
 */
export function syncCollisionLookup(world: RAPIER.World): void {
  assertStepMovesNothing(world);
  world.step();
}

function assertStepMovesNothing(world: RAPIER.World): void {
  const { x, y, z } = world.gravity;
  if (x !== 0 || y !== 0 || z !== 0) {
    throw new Error("syncCollisionLookup needs a world without gravity: world.step() would move bodies");
  }
  world.bodies.forEach((body) => {
    if (body.isDynamic()) {
      throw new Error("syncCollisionLookup needs a world without dynamic bodies: world.step() would move them");
    }
  });
}

/** Flat ground, four solid edge walls, the box obstacles, the Pillars (spec 006), the Test Course platforms, and the Character's capsule. */
export function createStageWorld(start: { x: number; y: number; z: number }): StageWorld {
  const world = new RAPIER.World({ x: 0, y: 0, z: 0 }); // gravity is applied by the simulation itself
  const edge = STAGE_HALF_SIZE + WALL_THICKNESS;

  addBox(world, { x: 0, y: -0.5, z: 0 }, { x: edge, y: 0.5, z: edge }); // ground, top at y = 0
  const wallY = WALL_HEIGHT / 2;
  const wallHalf = WALL_THICKNESS / 2;
  const wallCentre = STAGE_HALF_SIZE + wallHalf;
  addBox(world, { x: wallCentre, y: wallY, z: 0 }, { x: wallHalf, y: wallY, z: edge });
  addBox(world, { x: -wallCentre, y: wallY, z: 0 }, { x: wallHalf, y: wallY, z: edge });
  addBox(world, { x: 0, y: wallY, z: wallCentre }, { x: edge, y: wallY, z: wallHalf });
  addBox(world, { x: 0, y: wallY, z: -wallCentre }, { x: edge, y: wallY, z: wallHalf });

  for (const o of [...OBSTACLES, ...PILLARS, ...COURSE_PLATFORMS]) {
    addBox(world, { x: o.x, y: o.height / 2, z: o.z }, { x: o.width / 2, y: o.height / 2, z: o.depth / 2 });
  }

  const body = world.createRigidBody(
    RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(start.x, start.y, start.z),
  );
  const characterCollider = world.createCollider(RAPIER.ColliderDesc.capsule(CAPSULE_HALF_SEGMENT, CHARACTER_RADIUS), body);

  const controller = world.createCharacterController(CONTROLLER_OFFSET);
  controller.setUp({ x: 0, y: 1, z: 0 });
  controller.setSlideEnabled(true);
  // Anything but flat ground slides, so a box's rounded-off top edge cannot hold the Character up.
  controller.setMinSlopeSlideAngle(MIN_SLIDE_ANGLE);

  syncCollisionLookup(world); // so the first movement query sees every collider
  return { world, body, characterCollider, controller };
}
