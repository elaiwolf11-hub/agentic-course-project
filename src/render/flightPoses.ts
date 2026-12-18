/**
 * Spec 014 behaviour 2: the shapes his body takes in Flight, as the user OK'd them. A shape is only where he is heading: FlightMotion lets every limb
 * chase it on its own spring and keeps it moving, so none of these is ever seen as a frozen pose.
 *
 * Directions are [outwards to that limb's own side, up towards his head, to his front], as if he stood upright.
 * Degrees are in his body: spine and head [bend forward, turn to his left, tip to his right].
 */
export type Triple = readonly [number, number, number];

export interface ArmShape {
  readonly upper: Triple;
  readonly fore: Triple;
}

export interface LegShape {
  readonly thigh: Triple;
  readonly shin: Triple;
  /** Degrees the toes point down. */
  readonly toes: number;
}

export interface BodyShape {
  readonly spine: Triple;
  readonly head: Triple;
  readonly leftArm: ArmShape;
  readonly rightArm: ArmShape;
  readonly leftLeg: LegShape;
  readonly rightLeg: LegShape;
}

export const SHAPES = {
  /** Regular Flight, at ease: half upright, arms hanging loosely back, one knee drawn up, the other leg trailing. Written for
   * his left side up; `mirrored` gives the other. */
  easy: {
    spine: [-6, 0, 3],
    head: [-34, 0, 0],
    leftArm: { upper: [0.56, -0.8, -0.2], fore: [0.5, -0.72, 0.42] },
    rightArm: { upper: [0.74, -0.62, -0.3], fore: [0.62, -0.74, 0.12] },
    leftLeg: { thigh: [0.16, -0.8, 0.6], shin: [0.1, -0.72, -0.68], toes: 34 },
    rightLeg: { thigh: [0.14, -1, -0.08], shin: [0.12, -0.92, -0.38], toes: 50 },
  },
  /** Fast Flight as it starts: arms thrown out to the sides. */
  burst: {
    spine: [-16, 0, 0],
    head: [-52, 0, 0],
    leftArm: { upper: [0.94, -0.12, -0.3], fore: [0.95, -0.28, -0.05] },
    rightArm: { upper: [0.94, -0.12, -0.3], fore: [0.95, -0.28, -0.05] },
    leftLeg: { thigh: [0.2, -1, 0.02], shin: [0.16, -0.95, -0.35], toes: 50 },
    rightLeg: { thigh: [0.2, -1, -0.04], shin: [0.16, -0.98, -0.22], toes: 50 },
  },
  /** Fast Flight: flat and long, elbows out, fists back by his hips, feet trailing. */
  rush: {
    spine: [-12, 0, 0],
    head: [-54, 0, 0],
    leftArm: { upper: [0.6, -0.7, -0.42], fore: [0.32, -0.9, 0.12] },
    rightArm: { upper: [0.66, -0.66, -0.36], fore: [0.3, -0.92, 0.2] },
    leftLeg: { thigh: [0.12, -1, 0.04], shin: [0.1, -0.96, -0.3], toes: 55 },
    rightLeg: { thigh: [0.14, -1, -0.06], shin: [0.12, -1, -0.14], toes: 58 },
  },
  /** Only up: he stretches, looks up, one knee raised, arms pressed down by the air. */
  rise: {
    spine: [-15, 0, 0],
    head: [-30, 0, 0],
    leftArm: { upper: [0.6, -0.72, -0.42], fore: [0.58, -0.8, -0.06] },
    rightArm: { upper: [0.66, -0.74, -0.3], fore: [0.52, -0.82, 0.08] },
    leftLeg: { thigh: [0.12, -0.5, 0.86], shin: [0.08, -0.93, -0.36], toes: 50 },
    rightLeg: { thigh: [0.1, -1, -0.16], shin: [0.08, -0.94, -0.36], toes: 60 },
  },
  /** Only down: he looks down, knees loose, arms lifted out by the air. */
  sink: {
    spine: [8, 0, 0],
    head: [20, 0, 0],
    leftArm: { upper: [0.92, 0.14, -0.14], fore: [0.8, 0.48, 0.24] },
    rightArm: { upper: [0.92, 0.04, -0.1], fore: [0.84, 0.36, 0.3] },
    leftLeg: { thigh: [0.2, -0.78, 0.58], shin: [0.15, -0.92, -0.38], toes: 22 },
    rightLeg: { thigh: [0.24, -0.95, 0.22], shin: [0.2, -0.78, -0.58], toes: 34 },
  },
  /** Flying steeply up: he drives up chest first, arms pressed back along him, one knee coming forward. */
  climb: {
    spine: [-18, 0, 0],
    head: [-36, 0, 0],
    leftArm: { upper: [0.5, -0.8, -0.4], fore: [0.42, -0.9, -0.12] },
    rightArm: { upper: [0.56, -0.8, -0.3], fore: [0.4, -0.9, 0.02] },
    leftLeg: { thigh: [0.12, -0.84, 0.5], shin: [0.1, -0.95, -0.3], toes: 50 },
    rightLeg: { thigh: [0.12, -1, -0.12], shin: [0.1, -0.98, -0.2], toes: 60 },
  },
  /** Flying steeply down: head first, arms swept back by the air, legs loose above him. */
  dive: {
    spine: [-8, 0, 0],
    head: [-40, 0, 0],
    leftArm: { upper: [0.72, -0.4, -0.6], fore: [0.62, -0.7, -0.4] },
    rightArm: { upper: [0.78, -0.34, -0.5], fore: [0.66, -0.72, -0.26] },
    leftLeg: { thigh: [0.26, -0.95, 0.3], shin: [0.2, -0.86, -0.5], toes: 48 },
    rightLeg: { thigh: [0.26, -1, 0.02], shin: [0.22, -0.96, -0.28], toes: 54 },
  },
  /** He stops: he sits back against the air, legs swung ahead of him, arms opening. */
  brake: {
    spine: [10, 0, 0],
    head: [2, 0, 0],
    leftArm: { upper: [0.82, -0.3, 0.36], fore: [0.62, 0.1, 0.76] },
    rightArm: { upper: [0.86, -0.36, 0.24], fore: [0.7, 0.02, 0.7] },
    leftLeg: { thigh: [0.18, -0.8, 0.62], shin: [0.14, -0.96, -0.2], toes: 18 },
    rightLeg: { thigh: [0.2, -0.92, 0.36], shin: [0.16, -0.85, -0.5], toes: 28 },
  },
} as const satisfies Record<string, BodyShape>;

export type ShapeName = keyof typeof SHAPES;
export const SHAPE_NAMES = Object.keys(SHAPES) as ShapeName[];

/** The same shape with his left and right side swapped. */
export function mirrored(shape: BodyShape): BodyShape {
  const turned = ([x, y, z]: Triple): Triple => [x, -y, -z];
  return {
    spine: turned(shape.spine),
    head: turned(shape.head),
    leftArm: shape.rightArm,
    rightArm: shape.leftArm,
    leftLeg: shape.rightLeg,
    rightLeg: shape.leftLeg,
  };
}

/** Where each part starts in the flat list of a shape's numbers. */
export const AT = { spine: 0, head: 3, leftArm: 6, rightArm: 12, leftLeg: 18, rightLeg: 25 } as const;
export const SHAPE_SIZE = 32;

/** A shape as one list of numbers, so shapes can be mixed and sprung number by number. */
export function flat(shape: BodyShape): readonly number[] {
  const arm = (a: ArmShape): number[] => [...a.upper, ...a.fore];
  const leg = (l: LegShape): number[] => [...l.thigh, ...l.shin, l.toes];
  return [...shape.spine, ...shape.head, ...arm(shape.leftArm), ...arm(shape.rightArm), ...leg(shape.leftLeg), ...leg(shape.rightLeg)];
}
