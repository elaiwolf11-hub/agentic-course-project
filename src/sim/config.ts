/** All tunable numbers of the movement simulation. Values come from spec 001 (approved numbers). */

/** Fixed simulation step in seconds. */
export const FIXED_DT = 1 / 60;

/** Height of the placeholder Character in metres. One "body length" is this long. */
export const BODY_HEIGHT = 1.8;
export const CHARACTER_RADIUS = 0.4;
/** Half the length of the straight part of the capsule (total height = 2 * (half + radius)). */
export const CAPSULE_HALF_SEGMENT = BODY_HEIGHT / 2 - CHARACTER_RADIUS;

/** Run speed in body lengths per second (spec: about 6). */
export const RUN_SPEED_BODY_LENGTHS = 6;
export const RUN_SPEED = RUN_SPEED_BODY_LENGTHS * BODY_HEIGHT;
/** Seconds to reach full speed and seconds to come to a stop. */
export const ACCEL_TIME = 0.15;
export const ACCELERATION = RUN_SPEED / ACCEL_TIME;
/** From this speed over the ground (m/s) the drawing counts him as moving: he turns the way he goes, and his model runs. */
export const MOVING_SPEED = 0.5;

export const GRAVITY = 25;
/** Peak height of a ground jump in metres (spec 002: about 1.4 body heights). */
export const JUMP_HEIGHT = 2.5;
/** Jumps allowed in the air before landing again (spec 002: one double jump). */
export const AIR_JUMPS = 1;
/** Seconds after running off an edge in which a jump press still counts as a ground jump (spec 002 v2). */
export const EDGE_GRACE_TIME = 0.1;
export const JUMP_SPEED = Math.sqrt(2 * GRAVITY * JUMP_HEIGHT);

export const DASH_MULTIPLIER = 3;
export const DASH_DURATION = 0.2;
export const DASH_CHARGES = 2;
/** Seconds for one dash charge to refill; charges refill one at a time. */
export const DASH_REFILL_TIME = 2;

/** The Stage is a square, centred on the origin. */
export const STAGE_SIZE = 100;
export const STAGE_HALF_SIZE = STAGE_SIZE / 2;
export const WALL_THICKNESS = 2;
export const WALL_HEIGHT = 20;
/** Spec 014 criterion 4: an invisible ceiling this high above the ground (m). Nothing rises past it, in Flight or not. */
export const STAGE_CEILING = 50;

export interface ObstacleSpec {
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  readonly height: number;
}

/** Box obstacles on the Stage (centre on the ground plane). The first one is straight ahead of the start. */
export const OBSTACLES: readonly ObstacleSpec[] = [
  { x: 0, z: -12, width: 6, depth: 6, height: 3 },
  { x: -15, z: 10, width: 4, depth: 8, height: 3 },
  { x: 18, z: -20, width: 8, depth: 4, height: 3 },
  { x: -25, z: -30, width: 5, depth: 5, height: 4 },
  { x: 30, z: 25, width: 6, depth: 6, height: 3 },
];

/**
 * Spec 006a: tall Pillars on open ground, away from the start, the Test Course corner and the boxes.
 * Solid like the boxes; their shadows are where the Ninja hides. Each has its own footprint and height,
 * so each shadow has its own shape.
 */
export const PILLARS: readonly ObstacleSpec[] = [
  { x: 10, z: 8, width: 1.5, depth: 1.5, height: 10 },
  { x: -12, z: -25, width: 3, depth: 3, height: 7 },
  { x: 35, z: -5, width: 1, depth: 1, height: 11 },
  { x: 10, z: 38, width: 4, depth: 2, height: 6 },
];

/** Spec 006: unit direction from the ground toward the sun. The drawn sun light shines along it (light at 30, 60, 20). */
export const SUN_DIRECTION = (() => {
  const length = Math.hypot(30, 60, 20);
  return { x: 30 / length, y: 60 / length, z: 20 / length } as const;
})();

/** Where the Character starts, as a point on the ground. */
export const START_POSITION = { x: 0, z: 0 } as const;

/** Skin offset of Rapier's kinematic character controller, in metres. */
export const CONTROLLER_OFFSET = 0.01;
/** Surfaces tilted more than this (radians, about 5 degrees) make the Character slide down; only flat tops hold it. */
export const MIN_SLIDE_ANGLE = (5 * Math.PI) / 180;
/** Smallest horizontal speed that counts as "moving". */
export const MOVING_EPSILON = 0.01;
