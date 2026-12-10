import { BODY_HEIGHT } from "./config";
import type { CharacterState } from "./simulation";

/** The numbers the F3 debug panel shows, taken straight from the simulation state. */
export interface DebugReadout {
  readonly speedBodyLengths: number;
  readonly feetHeightBodyLengths: number;
  readonly grounded: boolean;
  readonly dashCharges: number;
  readonly positionBodyLengths: { readonly x: number; readonly z: number };
  readonly cameraDegrees: number;
}

const FULL_TURN_DEGREES = 360;

function normaliseDegrees(radians: number): number {
  const degrees = (radians * 180) / Math.PI;
  return ((degrees % FULL_TURN_DEGREES) + FULL_TURN_DEGREES) % FULL_TURN_DEGREES;
}

export function debugReadout(state: CharacterState, cameraYaw: number): DebugReadout {
  const { position, velocity } = state;
  return {
    // Spec 007d v3 ruling D9: the speed in 3D, so a climb or a dive counts, not only the speed along the ground.
    speedBodyLengths: Math.hypot(velocity.x, velocity.y, velocity.z) / BODY_HEIGHT,
    feetHeightBodyLengths: (position.y - BODY_HEIGHT / 2) / BODY_HEIGHT,
    grounded: state.grounded,
    dashCharges: state.dashCharges,
    positionBodyLengths: { x: position.x / BODY_HEIGHT, z: position.z / BODY_HEIGHT },
    cameraDegrees: normaliseDegrees(cameraYaw),
  };
}
