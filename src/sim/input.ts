/**
 * What the player asks for during one simulation step.
 * `forward/back/left/right` are held keys (W/S/A/D). `jump` and `dash` are presses:
 * true only on the step where the key went down.
 */
export interface SimInput {
  readonly forward: boolean;
  readonly back: boolean;
  readonly left: boolean;
  readonly right: boolean;
  readonly jump: boolean;
  readonly dash: boolean;
  /** Camera yaw in radians. 0 looks along -z; positive turns left (counter-clockwise from above). */
  readonly yaw: number;
}

export const NO_INPUT: SimInput = {
  forward: false,
  back: false,
  left: false,
  right: false,
  jump: false,
  dash: false,
  yaw: 0,
};
