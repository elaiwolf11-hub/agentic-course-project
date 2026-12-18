/**
 * Spec 008d readings 4 and 14: Spirit Warrior's still poses for the air. There is no clip for them in the rigged
 * model, so each is made from the first moment of his standing move, or from his resting pose, by turning single bones.
 */
import * as THREE from "three";
import { keepPose, pointAs, poseAt, turnBone, turnInBody } from "./pose-bones.mjs";

/** A turn is [bone, axis of his body (x: to his left side, y: up, z: to his front), degrees]. */
const LEGS_IN = [["LeftUpperLeg", "y", -14], ["RightUpperLeg", "y", 14], ["LeftUpperLeg", "z", -4], ["RightUpperLeg", "z", 4]];
const RISE_LEFT = [
  ...LEGS_IN,
  ["Spine", "x", 4], ["Chest", "x", 4], ["Neck", "x", -8],
  ["LeftUpperLeg", "x", -82], ["LeftLowerLeg", "x", 100], ["LeftFoot", "x", 25],
  ["RightUpperLeg", "x", 14], ["RightLowerLeg", "x", 28], ["RightFoot", "x", 40],
  ["LeftUpperArm", "x", 30], ["LeftUpperArm", "z", 8], ["LeftLowerArm", "x", -50],
  ["RightUpperArm", "x", -35], ["RightUpperArm", "z", -8], ["RightLowerArm", "x", -70],
];
const FALL_LEFT = [
  ...LEGS_IN,
  ["Spine", "x", 8], ["Neck", "x", 6],
  ["LeftUpperLeg", "x", -45], ["LeftLowerLeg", "x", 58], ["LeftFoot", "x", 10],
  ["RightUpperLeg", "x", -6], ["RightLowerLeg", "x", 34], ["RightFoot", "x", 22],
  ["LeftUpperArm", "z", 50], ["LeftLowerArm", "x", -40],
  ["RightUpperArm", "z", -50], ["RightLowerArm", "x", -40],
];
const TUCK = [
  ...LEGS_IN,
  ["Spine", "x", 18], ["Chest", "x", 14], ["Neck", "x", 14],
  ["LeftUpperLeg", "x", -112], ["LeftLowerLeg", "x", 128], ["LeftFoot", "x", 25],
  ["RightUpperLeg", "x", -112], ["RightLowerLeg", "x", 128], ["RightFoot", "x", 25],
  ["LeftUpperArm", "x", -50], ["LeftLowerArm", "x", -70],
  ["RightUpperArm", "x", -50], ["RightLowerArm", "x", -70],
];
const FLY = [
  ["LeftUpperLeg", "y", -20], ["RightUpperLeg", "y", 18], ["LeftUpperLeg", "z", -10], ["RightUpperLeg", "z", 10],
  ["LeftLowerLeg", "x", -4], ["RightLowerLeg", "x", -4], ["LeftFoot", "x", 45], ["RightFoot", "x", 45],
];

/**
 * Spec 014 v3 behaviour 2 (the user's reference video, 2026-12-18): Flight's poses are casual, not a superman dive.
 * The game leans the figure into the flight; in the pose he is upright. FLY_SLOW: moving in slow Flight, knees a little
 * bent, fists tucked in front of his chest. FLY_FAST: fast Flight, legs together and trailing, one fist low in front of
 * his chest, the other elbow bent back, head up so he looks ahead once he lies nearly flat.
 */
const FLY_SLOW = [
  ["LeftUpperLeg", "y", -14], ["RightUpperLeg", "y", 14], ["LeftUpperLeg", "z", -4], ["RightUpperLeg", "z", 4],
  ["LeftUpperLeg", "x", -10], ["LeftLowerLeg", "x", 35], ["LeftFoot", "x", 35],
  ["RightUpperLeg", "x", 8], ["RightLowerLeg", "x", 45], ["RightFoot", "x", 40],
  ["LeftUpperArm", "x", -25], ["LeftUpperArm", "z", 10], ["LeftLowerArm", "x", -105],
  ["RightUpperArm", "x", -25], ["RightUpperArm", "z", -10], ["RightLowerArm", "x", -105],
  ["Neck", "x", -15],
];
const FLY_FAST = [
  ["LeftUpperLeg", "y", -14], ["RightUpperLeg", "y", 14], ["LeftUpperLeg", "z", -3], ["RightUpperLeg", "z", 3],
  ["LeftUpperLeg", "x", 6], ["LeftLowerLeg", "x", 22], ["LeftFoot", "x", 45],
  ["RightUpperLeg", "x", 2], ["RightLowerLeg", "x", 14], ["RightFoot", "x", 45],
  ["RightUpperArm", "x", -40], ["RightUpperArm", "z", -8], ["RightLowerArm", "x", -95],
  ["LeftUpperArm", "x", 35], ["LeftUpperArm", "z", 12], ["LeftLowerArm", "x", -100],
  ["Spine", "x", -10], ["Neck", "x", -36], ["Head", "x", -26],
];

/** The standing move leans his left leg 19 degrees out, so his legs start from the resting pose, which is even. */
const LEGS = /^(Left|Right)(UpperLeg|LowerLeg|Foot|Toes)/;
const TRUNK = /^(Hips|Spine|Chest|UpperChest|Neck|Head)$/;
const ARM = ["Shoulder", "UpperArm", "LowerArm", "Hand"];

/** `resting`: the bones that start from the resting pose; `evenArms`: his right arm mirrors his left one. */
const POSES = {
  "rise-left": { turns: RISE_LEFT, resting: [LEGS] },
  "rise-right": { turns: mirrored(RISE_LEFT), resting: [LEGS] },
  "fall-left": { turns: FALL_LEFT, resting: [LEGS] },
  "fall-right": { turns: mirrored(FALL_LEFT), resting: [LEGS] },
  tuck: { turns: TUCK, resting: [LEGS] },
  fly: { turns: FLY, resting: [LEGS, TRUNK], evenArms: true },
  "fly-slow": { turns: FLY_SLOW, resting: [LEGS, TRUNK], evenArms: true },
  "fly-fast": { turns: FLY_FAST, resting: [LEGS, TRUNK], evenArms: true },
};

/** The same turns for his other side. */
function mirrored(turns) {
  const other = { Left: "Right", Right: "Left" };
  return turns.map(([bone, axis, degrees]) => [bone.replace(/^(Left|Right)/, (side) => other[side]), axis, axis === "x" ? degrees : -degrees]);
}

/**
 * The poses as moves of one moment. `body` holds the bones in their resting pose, upright (y up) and facing +z; it is
 * left as it was.
 */
export function stillPoses(body, stand) {
  const bones = [];
  body.traverse((o) => o.isBone && bones.push(o));
  const putBack = keepPose(bones);
  const clips = Object.entries(POSES).map(([name, { turns, resting, evenArms }]) => {
    putBack(bones);
    poseAt(body, stand, 0);
    putBack(bones.filter((b) => resting.some((r) => r.test(b.name))));
    if (evenArms) mirrorLeftArm(body, bones, putBack);
    turns.forEach((turn) => turnBone(body, ...turn));
    const pose = bones.flatMap((b) => [
      new THREE.QuaternionKeyframeTrack(`${b.name}.quaternion`, [0], b.quaternion.toArray()),
      new THREE.VectorKeyframeTrack(`${b.name}.position`, [0], b.position.toArray()),
    ]);
    return new THREE.AnimationClip(name, 0, pose);
  });
  putBack(bones);
  return clips;
}

/** Turns his right arm as far from its resting pose as the left one is from its own, to the other side. */
function mirrorLeftArm(body, bones, putBack) {
  const arm = (side) => ARM.map((part) => body.getObjectByName(`${side}${part}`));
  const posedLeft = arm("Left").map(turnInBody);
  const poseAgain = keepPose(bones);
  putBack(bones);
  const [restLeft, restRight] = [arm("Left").map(turnInBody), arm("Right").map(turnInBody)];
  poseAgain(bones);
  arm("Right").forEach((bone, i) => {
    const turn = posedLeft[i].multiply(restLeft[i].invert());
    pointAs(bone, new THREE.Quaternion(turn.x, -turn.y, -turn.z, turn.w).multiply(restRight[i]));
  });
}
