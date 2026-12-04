/**
 * Spec 004 items 9 and 21: the placeholder stickman, built from separate parts (head, body, arms, legs) so a
 * real 3D model can replace it later. The group's origin is the body's centre; it faces -z.
 */
import * as THREE from "three";

export interface Stickman {
  readonly group: THREE.Group;
  /** Every part's material, so the whole figure can be tinted (the Brute's wind-up glow). */
  readonly materials: readonly THREE.MeshStandardMaterial[];
  readonly leftArm: THREE.Object3D;
  readonly rightArm: THREE.Object3D;
  readonly leftLeg: THREE.Object3D;
  readonly rightLeg: THREE.Object3D;
}

/** Shares of the full height. */
const LEG_LENGTH = 0.45;
const SHOULDER_HEIGHT = 0.78;
const NECK_HEIGHT = 0.8;
const HEAD_RADIUS = 0.1;
const ARM_LENGTH = 0.38;
const HIP_HALF_WIDTH = 0.06;
const SHOULDER_HALF_WIDTH = 0.12;
const LIMB_RADIUS = 0.035;
const TORSO_RADIUS = 0.06;
const VISOR_COLOR = 0xffffff;

/** A limb hanging straight down from a pivot at its top, so rotating the pivot swings the whole limb. */
function limb(length: number, radius: number, material: THREE.Material): THREE.Group {
  const pivot = new THREE.Group();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 8), material);
  mesh.position.y = -length / 2;
  pivot.add(mesh);
  return pivot;
}

export function createStickman(height: number, color: number): Stickman {
  const material = new THREE.MeshStandardMaterial({ color });
  const group = new THREE.Group();
  const feet = -height / 2;
  const hipY = feet + LEG_LENGTH * height;

  const torsoLength = (NECK_HEIGHT - LEG_LENGTH) * height;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(TORSO_RADIUS * height, TORSO_RADIUS * height, torsoLength, 10), material);
  torso.position.y = hipY + torsoLength / 2;

  const head = new THREE.Mesh(new THREE.SphereGeometry(HEAD_RADIUS * height, 16, 12), material);
  head.position.y = feet + (NECK_HEIGHT + HEAD_RADIUS) * height;
  // A white visor on the face shows which way the figure faces.
  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(HEAD_RADIUS * height * 1.2, HEAD_RADIUS * height * 0.4, HEAD_RADIUS * height * 0.4),
    new THREE.MeshStandardMaterial({ color: VISOR_COLOR }),
  );
  visor.position.set(0, head.position.y + HEAD_RADIUS * height * 0.15, -HEAD_RADIUS * height * 0.85);

  const legLength = LEG_LENGTH * height;
  const leftLeg = limb(legLength, LIMB_RADIUS * height, material);
  const rightLeg = limb(legLength, LIMB_RADIUS * height, material);
  leftLeg.position.set(-HIP_HALF_WIDTH * height, hipY, 0);
  rightLeg.position.set(HIP_HALF_WIDTH * height, hipY, 0);

  const armLength = ARM_LENGTH * height;
  const leftArm = limb(armLength, LIMB_RADIUS * height, material);
  const rightArm = limb(armLength, LIMB_RADIUS * height, material);
  const shoulderY = feet + SHOULDER_HEIGHT * height;
  leftArm.position.set(-SHOULDER_HALF_WIDTH * height, shoulderY, 0);
  rightArm.position.set(SHOULDER_HALF_WIDTH * height, shoulderY, 0);

  group.add(torso, head, visor, leftLeg, rightLeg, leftArm, rightArm);
  return { group, materials: [material], leftArm, rightArm, leftLeg, rightLeg };
}

/** Arms and legs swing while moving. `phase` advances with distance walked; `amount` is 0 (still) to 1 (running). */
export function poseWalk(figure: Stickman, phase: number, amount: number): void {
  const swing = Math.sin(phase) * 0.7 * amount;
  figure.leftLeg.rotation.x = swing;
  figure.rightLeg.rotation.x = -swing;
  figure.leftArm.rotation.x = -swing;
  figure.rightArm.rotation.x = swing;
}

/** Right arm thrust forward, 0 (down) to 1 (straight ahead). */
export function posePunch(figure: Stickman, amount: number): void {
  figure.rightArm.rotation.x = (Math.PI / 2) * amount;
}

/** Right arm raised up and back for a big swing, 0 to 1. */
export function poseWindUp(figure: Stickman, amount: number): void {
  figure.rightArm.rotation.x = -0.8 * Math.PI * amount;
  figure.leftArm.rotation.x = -0.3 * Math.PI * amount;
}
