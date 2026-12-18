/**
 * What the player asks for during one simulation step.
 * `forward/back/left/right` are held keys (W/S/A/D). `jump` and `dash` are presses:
 * true only on the step where the key went down.
 * Spec 014: `flight` is the F press; `up` (Space), `down` (X) and `fast` (Shift) are held keys that only Flight reads.
 */
export interface SimInput {
  readonly forward: boolean;
  readonly back: boolean;
  readonly left: boolean;
  readonly right: boolean;
  readonly jump: boolean;
  readonly dash: boolean;
  readonly flight: boolean;
  readonly up: boolean;
  readonly down: boolean;
  readonly fast: boolean;
  /** Camera yaw in radians. 0 looks along -z; positive turns left (counter-clockwise from above). */
  readonly yaw: number;
  /** Camera pitch in radians: positive looks down, negative up. Only Flight reads it (spec 014). */
  readonly pitch: number;
}

export const NO_INPUT: SimInput = {
  forward: false,
  back: false,
  left: false,
  right: false,
  jump: false,
  dash: false,
  flight: false,
  up: false,
  down: false,
  fast: false,
  yaw: 0,
  pitch: 0,
};
