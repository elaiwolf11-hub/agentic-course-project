/**
 * Spec 008d readings 4 and 14: Spirit Warrior's still poses for the air. There is no clip for them in the rigged
 * model, so each is made from the first moment of his standing move, or from his resting pose, by turning single bones.
 */
import * as THREE from "three";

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
  const tracks = stand.tracks.filter((t) => body.getObjectByName(t.name.split(".")[0])); // the rest moves the .fbx's own holder
  const standing = new THREE.AnimationClip(stand.name, stand.duration, tracks);
  const clips = Object.entries(POSES).map(([name, { turns, resting, evenArms }]) => {
    putBack(bones);
    const mixer = new THREE.AnimationMixer(body);
    mixer.clipAction(standing).play();
    mixer.update(0);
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

/** Remembers how the bones are now; the answer puts all of them, or some, back that way. */
function keepPose(bones) {
  const kept = new Map(bones.map((b) => [b, { turn: b.quaternion.clone(), spot: b.position.clone() }]));
  return (some) => {
    for (const bone of some) {
      bone.quaternion.copy(kept.get(bone).turn);
      bone.position.copy(kept.get(bone).spot);
    }
  };
}

const turnInBody = (o) => o.getWorldQuaternion(new THREE.Quaternion());

function turnBone(body, name, axis, degrees) {
  const bone = body.getObjectByName(name);
  const about = new THREE.Vector3(+(axis === "x"), +(axis === "y"), +(axis === "z")).applyQuaternion(turnInBody(bone.parent).invert());
  bone.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(about, THREE.MathUtils.degToRad(degrees)));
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
    const wanted = new THREE.Quaternion(turn.x, -turn.y, -turn.z, turn.w).multiply(restRight[i]);
    bone.quaternion.copy(turnInBody(bone.parent).invert().multiply(wanted));
  });
}
