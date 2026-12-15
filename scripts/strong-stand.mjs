/**
 * Spec 008d: Spirit Warrior's stronger standing move. It is the standing clip, with its breathing, and on top of it the
 * chest out, the arms ready and the feet apart. His feet stand where the fighting stance starts, so he can pass into it
 * without a foot that slides.
 */
import * as THREE from "three";
import { keepPose, pointAs, poseAt, spotInBody, turnBone, turnBy, turnInBody } from "./pose-bones.mjs";

/** [bone, axis of his body (x: to his left side, y: up, z: to his front), degrees]. */
const TURNS = [
  ["Spine", "x", -4], ["Chest", "x", -5], ["UpperChest", "x", -4], ["Neck", "x", 3], ["Head", "x", 7],
  ["LeftUpperLeg", "z", 7], ["RightUpperLeg", "z", -11], ["LeftUpperLeg", "y", -18],
  ["LeftUpperArm", "z", 8], ["LeftUpperArm", "x", 12], ["RightUpperArm", "z", -16], ["RightUpperArm", "x", 8],
  ["LeftLowerArm", "y", -35], ["LeftLowerArm", "x", -30], ["RightLowerArm", "x", -38], ["RightLowerArm", "y", 15],
];
/** After the ones above: he no longer leans back, and his fists show from behind (the user, 2026-12-14: "Fix 2, bigger"). */
const CORRECTION = [
  ["Spine", "x", 8], ["Chest", "x", 4], ["Head", "x", -5],
  ["LeftUpperArm", "z", 5], ["RightUpperArm", "z", -5], ["LeftUpperArm", "x", 8], ["RightUpperArm", "x", 8],
  ["LeftLowerArm", "x", 16], ["RightLowerArm", "x", 16],
];
const SIDES = ["Left", "Right"];
/** How much lower his hips are than in the clip, in metres, so his knees stay a little bent. */
const LOWER = 0.015;

/** `body` holds the bones in their resting pose and is left as it was. */
export function strongStand(body, stand, stance) {
  const bones = [];
  body.traverse((o) => o.isBone && bones.push(o));
  const putBack = keepPose(bones);
  poseAt(body, stance, 0);
  const planted = SIDES.map((side) => {
    const [foot, toes] = [body.getObjectByName(`${side}Foot`), body.getObjectByName(`${side}Toes`)];
    return { side, spot: spotInBody(foot), turn: turnInBody(foot), toes: toes.quaternion.clone() };
  });
  const times = stand.tracks.reduce((longest, t) => (t.times.length > longest.length ? t.times : longest), []);
  const moments = Array.from(times, (seconds) => {
    putBack(bones);
    poseAt(body, stand, seconds);
    [...TURNS, ...CORRECTION].forEach((turn) => turnBone(body, ...turn));
    lower(body.getObjectByName("Hips"), LOWER);
    planted.forEach((foot) => plant(body, foot));
    return bones.map((b) => ({ turn: b.quaternion.toArray(), spot: b.position.toArray() }));
  });
  putBack(bones);
  const tracks = bones.flatMap((b, i) => [
    new THREE.QuaternionKeyframeTrack(`${b.name}.quaternion`, times, moments.flatMap((m) => m[i].turn)),
    new THREE.VectorKeyframeTrack(`${b.name}.position`, times, moments.flatMap((m) => m[i].spot)),
  ]);
  return new THREE.AnimationClip(stand.name, stand.duration, tracks);
}

function lower(hips, metres) {
  const spot = spotInBody(hips);
  hips.position.copy(hips.parent.worldToLocal(spot.setY(spot.y - metres)));
}

/** Bends the knee and turns the thigh until the foot stands on its spot, flat, without moving the hips. */
function plant(body, { side, spot, turn, toes }) {
  const [thigh, shin, foot, toe] = ["UpperLeg", "LowerLeg", "Foot", "Toes"].map((part) => body.getObjectByName(side + part));
  const [hip, knee, ankle] = [thigh, shin, foot].map(spotInBody);
  const [upper, under] = [hip.distanceTo(knee), knee.distanceTo(ankle)];
  const reach = Math.min(hip.distanceTo(spot), (upper + under) * 0.999);
  const back = hip.clone().sub(knee);
  const down = ankle.clone().sub(knee);
  const wanted = Math.acos((upper ** 2 + under ** 2 - reach ** 2) / (2 * upper * under));
  turnBy(shin, new THREE.Quaternion().setFromAxisAngle(back.clone().cross(down).normalize(), wanted - back.angleTo(down)));
  const now = spotInBody(foot).sub(hip).normalize();
  turnBy(thigh, new THREE.Quaternion().setFromUnitVectors(now, spot.clone().sub(hip).normalize()));
  pointAs(foot, turn);
  toe.quaternion.copy(toes);
}
