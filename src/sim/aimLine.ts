/**
 * Where the Character's launches leave from and which way they go: toward what the crosshair is on. Moved out of
 * combat.ts (spec 011) so that file stays small; the slash, the ki blast, the wave and the feet beam all aim this way.
 */
import { rayHitsTarget, type Target, type Vec3 } from "./attacks";
import type { Aim } from "./combatTypes";
import { distanceAlongAim, towardAimPoint } from "./feetBeam";
import type { FigureSpec } from "./figureSpec";
import type { CameraView } from "./sight";
import type { Simulation } from "./simulation";

/** How far the crosshair looks for something to aim at, in metres. */
const AIM_MAX_DISTANCE = 100;
/** Closer than this to the launch point, the aim point gives no useful direction; fly along the sight line. */
const MIN_AIM_LENGTH = 0.5;
/** The camera's vertical opening (render/cameraRig: 70 degrees) and the screen shape when none is given. */
const DEFAULT_HALF_FOV_Y = (35 * Math.PI) / 180;
const DEFAULT_ASPECT = 16 / 9;

export function launchPoint(sim: Simulation, figure: FigureSpec): Vec3 {
  const p = sim.state.position;
  return { x: p.x, y: p.y + figure.handHeight, z: p.z }; // spec 008a behaviour 3: the figure's hand point
}

/** Toward what the crosshair is on (first obstacle or Enemy); `beyondFrom`: only Enemies past `from` (feet beam). */
export function aimDirection(sim: Simulation, targets: () => readonly Target[], from: Vec3, aim: Aim, beyondFrom = false): Vec3 {
  const wall = sim.freeDistance(aim.origin, aim.direction, AIM_MAX_DISTANCE);
  const near = beyondFrom ? distanceAlongAim(aim, from) : -Infinity;
  const hits = targets().map((t) => rayHitsTarget(aim.origin, aim.direction, AIM_MAX_DISTANCE, t, 0) ?? Infinity);
  const enemy = Math.min(...hits.filter((d) => d > near));
  return towardAimPoint(from, aim, Math.min(wall, enemy), MIN_AIM_LENGTH);
}

/** The Ninja's "seen" check when no camera is given: the aim, with the game's opening and a 16:9 screen. */
export function viewFromAim(aim: Aim): CameraView {
  return { origin: aim.origin, forward: aim.direction, halfFovY: DEFAULT_HALF_FOV_Y, aspect: DEFAULT_ASPECT };
}
