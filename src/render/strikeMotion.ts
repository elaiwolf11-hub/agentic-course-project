/**
 * Spec 015a: plays the motion of the strike the game reports (strikePoses) over the pose his moves gave him. The game says how
 * far along the strike is, so what the player sees lands exactly when it hurts.
 */
import * as THREE from "three";
import { sinceLanding } from "../sim/characterMove";
import { getMoveStats, type StrikeName } from "../sim/spiritConfig";
import type { LimbPoser } from "./limbPoser";
import { EASE, GUARD_MOMENT, GUARD_YAW, mixMoments, momentOf, motionSeconds, partsOf, type Moment } from "./strikePoses";

export interface PlayedStrike {
  readonly name: StrikeName;
  /** 0 to 1, from its start until he is back in his guard. */
  readonly progress: number;
}

/** Seconds until the first strike shows fully over his other moves, and until the last one has faded. */
const IN_SECONDS = 0.1;
const OUT_SECONDS = 0.22;
/** A strike starts from the pose the one before left him in, over this long; in the motion's own seconds. */
const CHAIN_SECONDS = 0.12;
/** The kick takes longer when it has further to turn: from his guard, or from an elbow he has nearly come back from. */
const LONG_CHAIN_SECONDS = 0.3;
const FULL_TURN = 360;
/** The kick's motion starts turned this far, where the elbow leaves him. */
const KICK_START_YAW = partsOf(momentOf("kick", 0)).yaw;
/** An elbow that has turned up to this many degrees further waits there for the kick to catch up. Beyond it he goes round once more. */
const YAW_SLACK = 50;
const GROUND_BONES = ["LeftFoot", "RightFoot", "LeftToesEnd", "RightToesEnd"];

/**
 * Criterion 11: his left foot carries every strike. From this long before the landing until this long after it, in seconds,
 * the foot stays where it is and his body moves over it; then his body drifts back, over about this long.
 */
const PLANTED = { before: 0.03, after: 0.05, backSeconds: 0.05 };
const STANDING_FOOT = "LeftFoot";

/** A shin this flat or flatter carries no weight: its foot keeps its angle to the shin. */
const STANDING_SHIN = 0.35;
const UP = new THREE.Vector3(0, 1, 0);

type Leg = ReturnType<typeof partsOf>["left"];

/** The same pose, `turns` whole turns to his right taken off. */
const unwound = ([yaw, legs, ...rest]: Moment, turns: number): Moment => [yaw - turns * FULL_TURN, legs - turns * FULL_TURN, ...rest];

/** The same pose with his body turned this far instead; his legs come along. */
const turnedTo = ([yaw, legs, ...rest]: Moment, to: number): Moment => [to, legs + to - yaw, ...rest];
/** In his guard, but still facing straight ahead: where a first strike starts from. */
const AT_REST = turnedTo(GUARD_MOMENT, 0);

/** The pose, turned no further to his left than `before`. */
const noFurtherLeft = ([yaw, legs, ...rest]: Moment, before: Moment): Moment => [Math.min(yaw, before[0]), Math.min(legs, before[1]), ...rest];

export class StrikeMotion {
  /** How much of the strike shows over his other moves, 0 to 1. */
  private share = 0;
  /** The pose, and how far his body really is turned, also while the pose shows only partly. */
  private now: Moment = AT_REST;
  private from: Moment = AT_REST;
  private chain = CHAIN_SECONDS;
  /** The strike the game reported last, also while its pose is broken off. */
  private last: PlayedStrike | null = null;
  /** He ran off out of this strike: its pose does not come back, whatever he does next. */
  private brokenOff = false;
  /** Criterion 2: out of the elbow the kick only ever turns on to his right, this many whole turns round. */
  private spinsOn = false;
  private turnsRound = 0;

  /** Where his standing foot is held, and how far his body has moved over for it; on the ground, in the figure's own frame. */
  private heldAt: THREE.Vector3 | null = null;
  private shift = new THREE.Vector3();

  /** Null when the body lacks a bone of his feet. Call it while he stands in his resting pose, his matrices up to date. */
  static for(limbs: LimbPoser, model: THREE.Object3D, body: THREE.Object3D, height: number): StrikeMotion | null {
    const bones = GROUND_BONES.map((name) => model.getObjectByName(name));
    if (!bones.every((bone) => bone !== undefined)) return null;
    body.updateMatrixWorld(true);
    const soles = bones.map((bone) => ({ bone, high: bone.getWorldPosition(new THREE.Vector3()).y + height / 2 }));
    return new StrikeMotion(limbs, body, height / 2, soles);
  }

  /** `body` turns about the middle of him; `soles` says how high each bone of his feet is above the ground when he stands. */
  private constructor(
    private readonly limbs: LimbPoser,
    private readonly body: THREE.Object3D,
    private readonly half: number,
    private readonly soles: readonly { readonly bone: THREE.Object3D; readonly high: number }[],
  ) {}

  /** Gives his bones back the pose under the strike. Call before his other moves play. */
  letGo(): void {
    this.limbs.letGo();
  }

  /** The strike's pose is gone at once: the feet beam or a pin has him. */
  drop(): void {
    this.last = null;
    this.brokenOff = false;
    this.clear();
  }

  private clear(): void {
    this.share = 0;
    this.now = AT_REST;
    this.heldAt = null;
    this.shift = new THREE.Vector3();
  }

  /** Call after everything else has posed and turned him. `strike` is null when he throws none; `runsOff` breaks it off. */
  show(strike: PlayedStrike | null, grounded: boolean, runsOff: boolean, dt: number): void {
    const starts = strike !== null && (strike.name !== this.last?.name || strike.progress < this.last.progress);
    if (starts) this.chainInto(strike.name);
    this.brokenOff = runsOff || (this.brokenOff && !starts && strike !== null);
    this.last = strike;
    const played = this.brokenOff ? null : strike;
    if (played) this.play(played, dt);
    else this.fade(dt);
    if (this.share === 0) return;
    this.pose(EASE(this.share));
    if (grounded) this.standOnLowestFoot(EASE(this.share));
    this.holdStandingFoot(grounded ? played : null, dt);
  }

  private play({ name, progress }: PlayedStrike, dt: number): void {
    const t = progress * motionSeconds(name);
    const wanted = unwound(momentOf(name, t), -this.turnsRound);
    const next = t < this.chain ? mixMoments(this.from, wanted, EASE(t / this.chain)) : wanted;
    this.now = this.spinsOn ? noFurtherLeft(next, this.now) : next;
    this.share = Math.min(1, this.share + dt / IN_SECONDS);
  }

  /** A new strike goes on from where the one before left him. */
  private chainInto(name: StrikeName): void {
    const [yaw] = this.now;
    this.spinsOn = name === "kick" && this.last?.name === "elbow";
    this.turnsRound = this.spinsOn ? Math.floor((yaw - KICK_START_YAW + YAW_SLACK) / FULL_TURN) : 0;
    if (!this.spinsOn) this.now = unwound(this.now, Math.round((yaw - GUARD_YAW) / FULL_TURN));
    this.from = this.now;
    const far = name === "kick" && Math.abs(this.from[0] - KICK_START_YAW - this.turnsRound * FULL_TURN) > 45;
    const comesIn = this.share < 1 ? (IN_SECONDS * motionSeconds(name)) / getMoveStats(name).guard : 0; // he turns as the pose comes in
    this.chain = Math.max(comesIn, far ? LONG_CHAIN_SECONDS : CHAIN_SECONDS);
  }

  private fade(dt: number): void {
    const before = this.share;
    this.share = Math.max(0, before - dt / OUT_SECONDS);
    if (this.share === 0) return this.clear();
    const [yaw] = unwound(this.now, Math.round(this.now[0] / FULL_TURN)); // the way back to the front is the short one
    this.now = turnedTo(this.now, (yaw * EASE(this.share)) / EASE(before));
  }

  private pose(share: number): void {
    const { yaw, legs, upper, left, right } = partsOf(this.now);
    const turn = THREE.MathUtils.degToRad(legs - yaw);
    this.limbs.pose([...upper, ...this.legShape(left, 1, turn), ...this.legShape(right, -1, turn)], share);
    this.body.rotation.y += THREE.MathUtils.degToRad(yaw);
  }

  /** A leg as LimbPoser wants it: in the frame of his body, while its own directions are in the frame his legs face. */
  private legShape({ thigh, shin, heel }: Leg, side: 1 | -1, turn: number): number[] {
    const turned = ([out, up, front]: readonly number[]): number[] => {
      const v = new THREE.Vector3(out * side, up, front).normalize().applyAxisAngle(UP, turn);
      return [v.x * side, v.y, v.z];
    };
    const [x, y, z] = turned(shin);
    // A foot that stands stays level however the shin leans.
    const stands = THREE.MathUtils.clamp(-y / STANDING_SHIN, 0, 1);
    const lean = THREE.MathUtils.radToDeg(Math.atan2(-z, Math.max(0.01, -y))) * stands;
    return [...turned(thigh), x, y, z, heel - lean];
  }

  /** His lowest foot stays on the ground, so bent knees take him down. */
  private standOnLowestFoot(share: number): void {
    const root = this.body.parent!;
    root.updateMatrixWorld(true);
    const floor = root.getWorldPosition(new THREE.Vector3()).y - this.half;
    const lowest = Math.min(...this.soles.map(({ bone, high }) => bone.getWorldPosition(new THREE.Vector3()).y - high));
    this.body.position.y += (floor - lowest) * share;
  }

  /** While a strike lands his hips turn over his standing foot, which does not slide. */
  private holdStandingFoot(strike: PlayedStrike | null, dt: number): void {
    const since = strike ? sinceLanding(strike) : Infinity;
    if (since >= -PLANTED.before && since <= PLANTED.after) {
      const foot = this.standingFoot();
      this.heldAt ??= foot.clone().add(this.shift);
      this.shift = this.heldAt.clone().sub(foot);
    } else {
      this.heldAt = null;
      this.shift = this.shift.clone().multiplyScalar(Math.exp(-dt / PLANTED.backSeconds));
    }
    this.body.position.add(this.shift);
  }

  private standingFoot(): THREE.Vector3 {
    const root = this.body.parent!;
    root.updateMatrixWorld(true);
    const { bone } = this.soles.find((sole) => sole.bone.name === STANDING_FOOT)!;
    return root.worldToLocal(bone.getWorldPosition(new THREE.Vector3())).setY(0);
  }
}
