/** Spec 003: the Test Course layout (platforms and Pressure Plates) and plate detection. */
import { BODY_HEIGHT, type ObstacleSpec } from "./config";
import { enteredPlate, initialCourseTimer, stepCourseTimer, type CourseTimerState, type PlateKind } from "./courseTimer";
import type { CharacterState } from "./simulation";

/**
 * The course platforms in the order a clean run visits them: solid boxes standing on the ground,
 * `height` is the top. The run goes from the start plate along these to the finish on the last one.
 * Which move each gap needs is written next to it; the course tests check those claims.
 */
export const COURSE_PLATFORMS: readonly ObstacleSpec[] = [
  { x: -28, z: 22, width: 4, depth: 4, height: 2 }, // P1: single jump from the ground
  { x: -35, z: 22, width: 4, depth: 4, height: 4 }, // P2
  { x: -42, z: 22, width: 4, depth: 4, height: 3 }, // P3
  { x: -44, z: 29, width: 4, depth: 4, height: 7 }, // P4: +4 m, needs the double jump
  { x: -44, z: 37, width: 4, depth: 4, height: 6 }, // P5 (keeps the z = 40 lane to the -x wall clear)
  { x: -44, z: 46, width: 4, depth: 4, height: 8 }, // P6
  { x: -23, z: 46, width: 4, depth: 4, height: 12 }, // P7: +4 m and a long gap, needs a dash
  { x: -23, z: 37, width: 4, depth: 4, height: 10 }, // P8
  { x: -31, z: 35, width: 4, depth: 4, height: 12 }, // P9
  { x: -36, z: 29, width: 4, depth: 4, height: 13 }, // P10: the finish
];

/** Side length of a square Pressure Plate, in metres. */
export const PLATE_SIZE = 2;

export interface PressurePlate {
  readonly kind: PlateKind;
  readonly x: number;
  readonly z: number;
  /** Height of the surface the plate lies on (0 = the ground). */
  readonly surface: number;
}

const FINISH_PLATFORM = COURSE_PLATFORMS[COURSE_PLATFORMS.length - 1];

export const COURSE_PLATES: readonly PressurePlate[] = [
  { kind: "start", x: -22, z: 22, surface: 0 },
  { kind: "resetRecord", x: -28, z: 15, surface: 0 }, // off every straight walk back to the start plate
  { kind: "finish", x: FINISH_PLATFORM.x, z: FINISH_PLATFORM.z, surface: FINISH_PLATFORM.height },
];

/** How far the feet may be from a plate's surface and still count as standing on it (covers the controller gap). */
const SURFACE_TOLERANCE = 0.15;

/** The plate the Character is standing on: grounded, its centre over the plate, its feet at the plate's height. */
export function plateUnder(state: CharacterState, plates: readonly PressurePlate[] = COURSE_PLATES): PlateKind | null {
  if (!state.grounded) return null;
  const feet = state.position.y - BODY_HEIGHT / 2;
  const half = PLATE_SIZE / 2;
  const plate = plates.find(
    (p) =>
      Math.abs(state.position.x - p.x) <= half &&
      Math.abs(state.position.z - p.z) <= half &&
      Math.abs(feet - p.surface) < SURFACE_TOLERANCE,
  );
  return plate?.kind ?? null;
}

/** The timer plus the plate the Character stood on last step (so a plate counts once, on stepping onto it). */
export interface CourseProgress {
  readonly timer: CourseTimerState;
  readonly plate: PlateKind | null;
}

export function initialCourseProgress(best: number | null): CourseProgress {
  return { timer: initialCourseTimer(best), plate: null };
}

/** Call once after every simulation step of `dt` seconds: finds the plate underfoot and advances the timer. */
export function advanceCourse(progress: CourseProgress, character: CharacterState, dt: number): CourseProgress {
  const plate = plateUnder(character);
  return { timer: stepCourseTimer(progress.timer, enteredPlate(progress.plate, plate), dt), plate };
}
