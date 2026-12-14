/** Small tools to pose a skeleton by hand. The body stands upright (y up) and faces +z. */
import * as THREE from "three";

/** Remembers how the bones are now; the answer puts all of them, or some, back that way. */
export function keepPose(bones) {
  const kept = new Map(bones.map((b) => [b, { turn: b.quaternion.clone(), spot: b.position.clone() }]));
  return (some) => {
    for (const bone of some) {
      bone.quaternion.copy(kept.get(bone).turn);
      bone.position.copy(kept.get(bone).spot);
    }
  };
}

export const turnInBody = (o) => o.getWorldQuaternion(new THREE.Quaternion());
export const spotInBody = (o) => o.getWorldPosition(new THREE.Vector3());

/** Turns a bone about an axis of his body (x: to his left side, y: up, z: to his front). */
export function turnBone(body, name, axis, degrees) {
  const about = new THREE.Vector3(+(axis === "x"), +(axis === "y"), +(axis === "z"));
  turnBy(body.getObjectByName(name), new THREE.Quaternion().setFromAxisAngle(about, THREE.MathUtils.degToRad(degrees)));
}

/** Turns a bone, and all that hangs on it, by a turn given in the body's frame. */
export function turnBy(bone, turn) {
  const parent = turnInBody(bone.parent);
  bone.quaternion.premultiply(parent.clone().invert().multiply(turn).multiply(parent));
}

/** Makes a bone point the way it is given in the body's frame. */
export function pointAs(bone, wanted) {
  bone.quaternion.copy(turnInBody(bone.parent).invert().multiply(wanted));
}

/** The bones as a move of one moment shows them. */
export function poseAt(body, clip, seconds) {
  const tracks = clip.tracks.filter((t) => body.getObjectByName(t.name.split(".")[0])); // the rest moves the .fbx's own holder
  const mixer = new THREE.AnimationMixer(body);
  const action = mixer.clipAction(new THREE.AnimationClip(clip.name, clip.duration, tracks)).play();
  action.paused = true;
  action.time = seconds;
  mixer.update(0);
}
