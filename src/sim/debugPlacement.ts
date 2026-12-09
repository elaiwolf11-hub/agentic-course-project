/**
 * Spec 007a-4: where the debug hooks put a body, and the camera angles they set, as plain logic (no physics).
 * Readings 1 to 3 and 9: units, too-close spots, never inside a box or past the Stage wall, "in front".
 */
import { CAMERA_MAX_PITCH, CAMERA_MIN_PITCH } from "./camera";
import { BODY_HEIGHT, CHARACTER_RADIUS, STAGE_HALF_SIZE } from "./config";
import { COURSE_PLATFORMS } from "./course";
import { SOLIDS } from "./enemies/spawn";
import type { Vec2 } from "./movement";

/** A body's spot in metres (`feet`: the height of its feet), or why there is none. */
export type Placement =
  | { readonly ok: true; readonly x: number; readonly z: number; readonly feet: number }
  | { readonly ok: false; readonly reason: string };

const DEGREES = Math.PI / 180;
/** Float slack at the Stage edge, so a spot exactly at the limit (copied from the F3 panel) still counts. */
const EDGE_SLACK = 1e-9;
/** Reading 2: the gap between two bodies placed point blank, in metres (more than two controller skins). */
export const POINT_BLANK_GAP = 0.05;

const FINISH = COURSE_PLATFORMS[COURSE_PLATFORMS.length - 1];
/** The top of the 13 m finish platform of the Test Course: its centre and its height, in metres. */
export const FINISH_PLATFORM_SPOT = { x: FINISH.x, z: FINISH.z, feet: FINISH.height } as const;

/**
 * Reading 3: the highest surface a body of `radius` centred at x, z (metres) would stand on: the top of every box,
 * Pillar or platform it would cut into, else the ground (0). Counting the whole body keeps it out of a box's side.
 */
export function surfaceTop(x: number, z: number, radius: number): number {
  return SOLIDS.reduce((top, o) => {
    // How far the round body's centre is from the box's footprint (0 inside it).
    const gapX = Math.max(0, Math.abs(x - o.x) - o.width / 2);
    const gapZ = Math.max(0, Math.abs(z - o.z) - o.depth / 2);
    return Math.hypot(gapX, gapZ) < radius ? Math.max(top, o.height) : top;
  }, 0);
}

/** The whole body fits inside the Stage walls (the walls' inner faces are STAGE_HALF_SIZE from the centre). */
function insideStage(x: number, z: number, radius: number): boolean {
  const limit = STAGE_HALF_SIZE - radius + EDGE_SLACK;
  return Math.abs(x) <= limit && Math.abs(z) <= limit;
}

/** A body of `radius` centred at x, z (metres), its feet at `height` (metres) or, given null, on the highest surface. */
export function bodySpot(x: number, z: number, height: number | null, radius: number): Placement {
  if (!insideStage(x, z, radius)) return { ok: false, reason: "that spot is past the Stage wall" };
  const top = surfaceTop(x, z, radius);
  return { ok: true, x, z, feet: height === null ? top : Math.max(height, top) };
}

/** placeCharacter's spot: x, z and the optional height in body lengths, as the F3 panel shows them (reading 1). */
export function characterSpot(x: number, z: number, height: number | undefined): Placement {
  const feet = height === undefined ? null : height * BODY_HEIGHT;
  return bodySpot(x * BODY_HEIGHT, z * BODY_HEIGHT, feet, CHARACTER_RADIUS);
}

/**
 * placeEnemy's spot: `distance` metres from `from` along the flat unit `forward` (reading 9), on the surface there.
 * A distance below what the two bodies allow puts it just touching the Character (reading 2).
 */
export function enemySpot(from: Vec2, forward: Vec2, distance: number, radius: number): Placement {
  const d = Math.max(distance, CHARACTER_RADIUS + radius + POINT_BLANK_GAP);
  return bodySpot(from.x + forward.x * d, from.z + forward.z * d, null, radius);
}

/**
 * Reading 1: `aim` takes degrees, pitch -90 (straight down) to 90 (straight up). The camera rig's pitch runs the
 * other way (positive: the camera above the Character, looking down), held inside its limits. Radians out.
 */
export function aimToRig(yawDegrees: number, pitchDegrees: number): { readonly yaw: number; readonly pitch: number } {
  const pitch = Math.min(CAMERA_MAX_PITCH, Math.max(CAMERA_MIN_PITCH, -pitchDegrees * DEGREES + 0)); // + 0: never -0
  return { yaw: yawDegrees * DEGREES, pitch };
}
