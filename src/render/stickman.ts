/**
 * Spec 004 items 9 and 21: the placeholder stickman, built from separate parts (head, body, arms, legs) so a
 * real 3D model can replace it later. The group's origin is the body's centre; it faces -z.
 */
import * as THREE from "three";
import { castFigureShadow } from "./characterLook";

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
/** The crouch before a leap squashes the figure to this share of its height. */
const CROUCH_SQUASH = 0.75;
/** Pinned under the Brute, the figure is squashed to this share of its height. */
export const PRESSED_SQUASH = 0.8;
/** ...and bulges this much sideways. */
const PRESSED_BULGE = 1.1;
/** Arms flung out to the sides while pressed down, in radians from hanging. */
const PRESSED_ARM_SPREAD = 1.2;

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
  castFigureShadow(group); // Character, Brute and Ninja alike
  return { group, materials: [material], leftArm, rightArm, leftLeg, rightLeg };
}

/**
 * The base pose for each frame: standing upright at full height, arms and legs swinging while moving.
 * `phase` advances with distance walked; `amount` is 0 (still) to 1 (running).
 */
export function poseWalk(figure: Stickman, phase: number, amount: number): void {
  figure.group.scale.set(1, 1, 1);
  figure.leftArm.rotation.z = 0;
  figure.rightArm.rotation.z = 0;
  const swing = Math.sin(phase) * 0.7 * amount;
  figure.leftLeg.rotation.x = swing;
  figure.rightLeg.rotation.x = -swing;
  figure.leftArm.rotation.x = -swing;
  figure.rightArm.rotation.x = swing;
}

/** Arms pointing straight up past the head (radians forward from hanging down). */
const ARMS_PAST_HEAD = Math.PI;

/**
 * Spec 007d v6, ruling L1: the superman pose while the feet beam flies Spirit Warrior. Legs straight and together, both
 * arms stretched past the head; no walking swing. The figure's tilt along the flight is set apart (render/flightPose).
 */
export function poseSuperman(figure: Stickman): void {
  figure.group.scale.set(1, 1, 1);
  figure.leftLeg.rotation.x = 0;
  figure.rightLeg.rotation.x = 0;
  figure.leftArm.rotation.set(ARMS_PAST_HEAD, 0, 0);
  figure.rightArm.rotation.set(ARMS_PAST_HEAD, 0, 0);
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

/** Squashes the figure to `share` of its height with its feet where they were (the group is placed at its centre first). */
function squashOnFeet(body: THREE.Object3D, share: number, height: number): void {
  body.scale.y = share;
  body.position.y -= ((1 - share) * height) / 2;
}

/** The whole-body part of the pinned look, shared with the Rodin model (spec 008b). Call after the figure is placed. */
export function squashPressed(body: THREE.Object3D, height: number): void {
  squashOnFeet(body, PRESSED_SQUASH, height);
  body.scale.x = PRESSED_BULGE;
  body.scale.z = PRESSED_BULGE;
}

/** Spec 005 item 4: crouched before a leap (and tucked in the air), 0 to 1. Call after the figure is placed. */
export function poseCrouch(figure: Stickman, amount: number, height: number): void {
  squashOnFeet(figure.group, 1 - (1 - CROUCH_SQUASH) * amount, height);
  figure.leftArm.rotation.x = -0.35 * Math.PI * amount;
  figure.rightArm.rotation.x = -0.35 * Math.PI * amount;
  figure.leftLeg.rotation.x = 0.3 * amount;
  figure.rightLeg.rotation.x = -0.3 * amount;
}

/** Spec 005 item 9: pressed down under the Brute's weight. Call after the figure is placed. */
export function posePressed(figure: Stickman, height: number): void {
  squashPressed(figure.group, height);
  figure.leftArm.rotation.set(0, 0, -PRESSED_ARM_SPREAD);
  figure.rightArm.rotation.set(0, 0, PRESSED_ARM_SPREAD);
}

/** Spec 005 item 11: coiled down for the reach-up punch, 0 to 1: knees bent, the right fist pulled down and back. */
export function poseReachUpWindUp(figure: Stickman, amount: number, height: number): void {
  poseCrouch(figure, 0.4 * amount, height);
  figure.rightArm.rotation.x = -0.25 * Math.PI * amount;
  figure.leftArm.rotation.x = 0;
}

/** Spec 005 item 11: the reach-up punch, the right arm straight up. */
/** A strike with the left arm: the swing and the liver punch of the combo (spec 015a reading 15). */
export function posePunchLeft(figure: Stickman, amount: number): void {
  figure.leftArm.rotation.x = (Math.PI / 2) * amount;
}
/** Spec 007a: the push, both arms thrust forward: the energy wave, and the kick on this plain figure (spec 015a). */
export function posePush(figure: Stickman): void {
  figure.leftArm.rotation.x = Math.PI / 2;
  figure.rightArm.rotation.x = Math.PI / 2;
}
export function posePunchUp(figure: Stickman): void {
  figure.rightArm.rotation.x = Math.PI;
}

/** Spec 007a-2: how far a stunned figure leans back (radians) and how far its arms fly out to the sides. */
const FLINCH_LEAN = 0.3;
const FLINCH_ARM_SPREAD = 0.6;
const FLINCH_ARM_BACK = -0.25;

/**
 * Spec 007a-2 behaviour 1: the small flinch of a stunned Enemy: leaning back, arms thrown out. Call after the figure
 * is placed and turned with `rotation.set(0, yaw, 0)`, so the lean never piles up from frame to frame.
 */
export function poseFlinch(figure: Stickman): void {
  figure.group.rotateX(FLINCH_LEAN);
  figure.leftArm.rotation.set(FLINCH_ARM_BACK, 0, -FLINCH_ARM_SPREAD);
  figure.rightArm.rotation.set(FLINCH_ARM_BACK, 0, FLINCH_ARM_SPREAD);
  figure.leftLeg.rotation.x = 0;
  figure.rightLeg.rotation.x = 0;
}
