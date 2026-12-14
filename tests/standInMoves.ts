import * as THREE from "three";

export const RUN_CLIP_SECONDS = 100; // long, so its time reads straight from the pose

/** How far each still stand-in move turns `Chest`, in radians: the turn of `Chest` tells which of them he shows. */
export const TURN = { stand: -0.5, "rise-left": 0.6, "rise-right": 0.8, "fall-left": 1, "fall-right": 1.2, tuck: 1.5, fly: -1 } as const;

/** A stand-in clip that turns `Chest` about x from `from` to `to` radians. */
function turning(name: string, seconds: number, from: number, to: number): THREE.AnimationClip {
  const turn = (x: number): number[] => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, 0, 0)).toArray();
  return new THREE.AnimationClip(name, seconds, [new THREE.QuaternionKeyframeTrack("Chest.quaternion", [0, seconds], [...turn(from), ...turn(to)])]);
}

/** Every move of the moves file. The run turns `Chest` from 0 to 1 radian, so its turn tells how far the run has played. */
export function standInMoves(): THREE.AnimationClip[] {
  return [turning("run", RUN_CLIP_SECONDS, 0, 1), ...Object.entries(TURN).map(([name, x]) => turning(name, 1, x, x))];
}
