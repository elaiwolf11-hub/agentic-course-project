/**
 * Spec 014: puts a body shape (flightPoses) on his bones, over the pose his moves gave them. It learns from his resting
 * pose which way each limb points, so a shape can simply say where a limb should point.
 */
import * as THREE from "three";
import { AT } from "./flightPoses";

const BONES = [
  "Hips", "Spine", "Chest", "UpperChest", "Neck", "Head",
  "LeftShoulder", "LeftUpperArm", "LeftLowerArm", "LeftHand",
  "RightShoulder", "RightUpperArm", "RightLowerArm", "RightHand",
  "LeftUpperLeg", "LeftLowerLeg", "LeftFoot",
  "RightUpperLeg", "RightLowerLeg", "RightFoot",
] as const;
type BoneName = (typeof BONES)[number];
type Side = "Left" | "Right";

const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);
const FRONT = Z;
const BACK = new THREE.Vector3(0, 0, -1);

/**
 * Criterion 13: knees only bend back and elbows only forward. Each keeps at least this much bend, eased in over `soft`, so
 * it never flips over. `help` is how much of the way a nearly straight limb would bend by itself.
 */
interface JointRule {
  readonly help: number;
  readonly leastBend: number;
  readonly soft: number;
}
const KNEE: JointRule = { help: 0.6, leastBend: 0.08, soft: 0.1 };
const ELBOW: JointRule = { help: 0.6, leastBend: 0.05, soft: 0.08 };

const turnAbout = (axis: THREE.Vector3, degrees: number): THREE.Quaternion =>
  new THREE.Quaternion().setFromAxisAngle(axis, THREE.MathUtils.degToRad(degrees));

/** The turn that stands for a limb part pointing `along`, its joint bending about `hinge`. */
function frame(along: THREE.Vector3, hinge: THREE.Vector3): THREE.Quaternion {
  const side = hinge.clone().addScaledVector(along, -hinge.dot(along)).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(along, side, along.clone().cross(side)));
}

interface RestBone {
  readonly bone: THREE.Object3D;
  /** His resting turn in his own frame (y up, facing +z, +x his left). */
  readonly turn: THREE.Quaternion;
  readonly spot: THREE.Vector3;
  readonly localSpot: THREE.Vector3;
  readonly parentTurn: THREE.Quaternion;
}

/** What turning a limb needs from the resting pose: the frames of its upper and its lower part. */
interface RestLimb {
  readonly upper: THREE.Quaternion;
  readonly lower: THREE.Quaternion;
  readonly bendsTo: THREE.Vector3;
}

export class LimbPoser {
  private readonly rest: ReadonlyMap<BoneName, RestBone>;
  /** The pose of his moves, under the shape that is on him now. */
  private readonly under = new Map<THREE.Object3D, { readonly turn: THREE.Quaternion; readonly spot: THREE.Vector3 }>();
  private readonly limbs: Readonly<Record<"LeftArm" | "RightArm" | "LeftLeg" | "RightLeg", RestLimb>>;

  /** Null when the body lacks one of the bones. `model` stands in its resting pose, its matrices up to date. */
  static for(model: THREE.Object3D): LimbPoser | null {
    return BONES.every((name) => model.getObjectByName(name)) ? new LimbPoser(model) : null;
  }

  private constructor(model: THREE.Object3D) {
    const back = model.matrixWorld.clone().invert();
    const own = (o: THREE.Object3D): THREE.Matrix4 => back.clone().multiply(o.matrixWorld);
    const turnOf = (o: THREE.Object3D): THREE.Quaternion => {
      const turn = new THREE.Quaternion();
      own(o).decompose(new THREE.Vector3(), turn, new THREE.Vector3());
      return turn;
    };
    this.rest = new Map(
      BONES.map((name) => {
        const bone = model.getObjectByName(name)!;
        const spot = new THREE.Vector3().setFromMatrixPosition(own(bone));
        return [name, { bone, turn: turnOf(bone), spot, localSpot: bone.position.clone(), parentTurn: turnOf(bone.parent!) }];
      }),
    );
    this.limbs = {
      LeftArm: this.restLimb("LeftUpperArm", "LeftLowerArm", "LeftHand", FRONT),
      RightArm: this.restLimb("RightUpperArm", "RightLowerArm", "RightHand", FRONT),
      LeftLeg: this.restLimb("LeftUpperLeg", "LeftLowerLeg", "LeftFoot", BACK),
      RightLeg: this.restLimb("RightUpperLeg", "RightLowerLeg", "RightFoot", BACK),
    };
  }

  private restLimb(upper: BoneName, lower: BoneName, end: BoneName, bendsTo: THREE.Vector3): RestLimb {
    const spot = (name: BoneName): THREE.Vector3 => this.rest.get(name)!.spot;
    const upperWay = spot(lower).clone().sub(spot(upper)).normalize();
    const lowerWay = spot(end).clone().sub(spot(lower)).normalize();
    const hinge = upperWay.clone().cross(bendsTo);
    return { upper: frame(upperWay, hinge), lower: frame(lowerWay, hinge), bendsTo };
  }

  /**
   * Gives his bones back the pose of his moves. Call before his moves play: three.js writes a bone only when its move
   * changes it, so in a still pose the shape would stay on him.
   */
  letGo(): void {
    for (const [bone, { turn, spot }] of this.under) {
      bone.quaternion.copy(turn);
      bone.position.copy(spot);
    }
    this.under.clear();
  }

  /** `shape` is a flat shape; `share` (0 to 1) is how much of it shows over the pose his moves gave him. */
  pose(shape: readonly number[], share: number): void {
    if (share <= 0) return;
    const at = (i: number): THREE.Vector3 => new THREE.Vector3(shape[i], shape[i + 1], shape[i + 2]);
    const [spine, head] = [at(AT.spine), at(AT.head)];
    const wanted = new Map<BoneName, THREE.Quaternion>();
    const chest = this.poseTrunk(spine, head, wanted);
    this.poseArm("Left", at(AT.leftArm), at(AT.leftArm + 3), chest, wanted);
    this.poseArm("Right", at(AT.rightArm), at(AT.rightArm + 3), chest, wanted);
    this.poseLeg("Left", at(AT.leftLeg), at(AT.leftLeg + 3), shape[AT.leftLeg + 6], wanted);
    this.poseLeg("Right", at(AT.rightLeg), at(AT.rightLeg + 3), shape[AT.rightLeg + 6], wanted);
    this.turnBones(wanted, share);
  }

  /** Spreads the bend of his back and of his neck over their bones. Returns the turn of his chest, which his arms hang on. */
  private poseTrunk(spine: THREE.Vector3, head: THREE.Vector3, wanted: Map<BoneName, THREE.Quaternion>): THREE.Quaternion {
    const bend = (v: THREE.Vector3, part: number): THREE.Quaternion =>
      turnAbout(Y, v.y * part).multiply(turnAbout(X, v.x * part)).multiply(turnAbout(Z, v.z * part));
    const low = bend(spine, 0.3);
    const mid = low.clone().multiply(bend(spine, 0.35));
    const chest = mid.clone().multiply(bend(spine, 0.35));
    const neck = chest.clone().multiply(bend(head, 0.45));
    wanted.set("Hips", new THREE.Quaternion()).set("Spine", low).set("Chest", mid).set("UpperChest", chest);
    wanted.set("Neck", neck).set("Head", neck.clone().multiply(bend(head, 0.55)));
    return chest;
  }

  private poseArm(side: Side, upper: THREE.Vector3, fore: THREE.Vector3, chest: THREE.Quaternion, wanted: Map<BoneName, THREE.Quaternion>): void {
    // The shoulder follows a raised arm a little, as a real one does.
    const lift = THREE.MathUtils.clamp(upper.y + 0.5, 0, 1.2) * 14 * (side === "Left" ? 1 : -1);
    const [top, low] = this.limbTurns(this.limbs[`${side}Arm`], side, upper, fore, ELBOW);
    const forearm = chest.clone().multiply(low);
    wanted.set(`${side}Shoulder`, chest.clone().multiply(turnAbout(Z, lift)));
    wanted.set(`${side}UpperArm`, chest.clone().multiply(top));
    wanted.set(`${side}LowerArm`, forearm).set(`${side}Hand`, forearm);
  }

  private poseLeg(side: Side, thigh: THREE.Vector3, shin: THREE.Vector3, toes: number, wanted: Map<BoneName, THREE.Quaternion>): void {
    const [top, low] = this.limbTurns(this.limbs[`${side}Leg`], side, thigh, shin, KNEE);
    wanted.set(`${side}UpperLeg`, top).set(`${side}LowerLeg`, low);
    wanted.set(`${side}Foot`, low.clone().multiply(turnAbout(X, toes)));
  }

  /** The waves may swing a nearly straight shin past its thigh; there the knee would bend forward and the leg flip round. */
  private keepBent(top: THREE.Vector3, low: THREE.Vector3, bendsTo: THREE.Vector3, rule: JointRule): THREE.Vector3 {
    const way = bendsTo.clone().addScaledVector(top, -bendsTo.dot(top)).normalize();
    const bend = low.dot(way);
    const over = bend - rule.leastBend;
    const kept = rule.leastBend + (over + Math.hypot(over, rule.soft)) / 2;
    return low.clone().addScaledVector(way, kept - bend).normalize();
  }

  /** How far both parts of a limb turn from their rest, so they point as wanted and the joint bends the right way. */
  private limbTurns(limb: RestLimb, side: Side, upper: THREE.Vector3, lower: THREE.Vector3, rule: JointRule): [THREE.Quaternion, THREE.Quaternion] {
    const out = side === "Left" ? 1 : -1;
    const top = new THREE.Vector3(upper.x * out, upper.y, upper.z).normalize();
    const low = this.keepBent(top, new THREE.Vector3(lower.x * out, lower.y, lower.z).normalize(), limb.bendsTo, rule);
    const hinge = top.clone().cross(low).addScaledVector(top.clone().cross(limb.bendsTo), rule.help);
    return [frame(top, hinge).multiply(limb.upper.clone().invert()), frame(low, hinge).multiply(limb.lower.clone().invert())];
  }

  private turnBones(wanted: ReadonlyMap<BoneName, THREE.Quaternion>, share: number): void {
    const turnOf = (name: BoneName): THREE.Quaternion => wanted.get(name)!.clone().multiply(this.rest.get(name)!.turn);
    for (const name of BONES) {
      const { bone, parentTurn, localSpot } = this.rest.get(name)!;
      const parent = BONES.find((other) => other === bone.parent?.name);
      this.under.set(bone, { turn: bone.quaternion.clone(), spot: bone.position.clone() });
      const above = parent ? turnOf(parent) : parentTurn.clone();
      bone.quaternion.slerp(above.invert().multiply(turnOf(name)), share);
      if (name === "Hips") bone.position.lerp(localSpot, share);
    }
  }
}
