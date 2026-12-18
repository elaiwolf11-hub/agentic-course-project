/**
 * Spec 008d: how a model with bones stands, runs, jumps and flies. The moves come from a file of their own, apart from
 * the body, so another body with the same bones plays them too.
 */
import * as THREE from "three";
import { MOVING_SPEED } from "../sim/config";
import { FLIGHT_BLEND_SECONDS } from "./flightPose";

/** The names of the moves in the file. The last eight are still poses; spec 014 added the two poses of moving in Flight. */
const MOVES = ["stand", "stance", "run", "rise-left", "rise-right", "fall-left", "fall-right", "tuck", "fly", "fly-slow", "fly-fast"] as const;
type MoveName = (typeof MOVES)[number];

/** Change how the moves play here; nothing else repeats these numbers. */
const MODEL_MOVES = {
  /** The speed over the ground, in m/s, that fits the run's steps at its own pace. */
  runStepSpeed: 5.6,
  /** The run plays at most this many times its own pace (the user, 2026-12-14). */
  fastestRun: 2,
  /** Seconds to pass between standing and running. */
  passSeconds: 0.15,
  /** Seconds of standing still before he goes into his fighting stance (the user, 2026-12-14: 2 to 3). */
  stanceAfterSeconds: 2.5,
  /** Seconds to pass into the stance, and back to the standing pose when he strikes or is hit on the spot. */
  intoStanceSeconds: 0.5,
  outOfStanceSeconds: 0.2,
  /** Seconds to pass into a pose of the air, and out of it on landing. */
  intoAirSeconds: 0.2,
  outOfAirSeconds: 0.15,
  /** Seconds to pass from one raised knee to the other, when he jumps again in the air. */
  otherKneeSeconds: 0.2,
  /** Seconds at least to pass between the rising and the falling pose: a jump turns his speed up at once. */
  otherWaySeconds: 0.2,
  /** Seconds to close his legs when the feet beam starts. */
  intoFlightSeconds: 0.1,
  /** Going up this fast (m/s) he is all in the rising pose, and going down this fast all in the falling one. */
  allInPoseSpeed: 8,
} as const;

/** Turns a file that cannot play the moves into a failed load (criterion 10): a move or a bone is missing. */
export function requireMoves(body: THREE.Object3D, clips: readonly THREE.AnimationClip[]): void {
  for (const name of MOVES) {
    const clip = clips.find((c) => c.name === name);
    if (!clip) throw new Error(`the moves file has no "${name}"`);
    for (const track of clip.tracks) {
      const bone = THREE.PropertyBinding.parseTrackName(track.name).nodeName;
      if (!(body.getObjectByName(bone) instanceof THREE.Bone)) throw new Error(`the model has no bone "${bone}", which "${name}" needs`);
    }
  }
}

/** `from`, moved towards `to` by `dt` out of the `seconds` that a whole change takes. */
function towards(from: number, to: number, dt: number, seconds: number): number {
  return from + THREE.MathUtils.clamp(to - from, -dt / seconds, dt / seconds);
}

/** What he is doing now, each 0 to 1. Their mix is the pose the player sees. */
interface Mix {
  readonly running: number;
  /** In his fighting stance, as far as he stands. */
  readonly stance: number;
  readonly airborne: number;
  readonly falling: number;
  /** The knee he raises: 0 the left one, 1 the right one. */
  readonly rightKnee: number;
  /** Rolled up for the flip. */
  readonly tuck: number;
  readonly flying: number;
  /** Spec 014: how far the flying pose is one of Flight's (1) rather than the feet beam's (0). */
  readonly cruising: number;
  /** Spec 014: how far Flight's pose is the fast one (1) rather than the slow one (0). */
  readonly fast: number;
}

/** How much each move has in the pose; together they make 1. */
function shares({ running, stance, airborne, falling, rightKnee, tuck, flying, cruising, fast }: Mix): Readonly<Record<MoveName, number>> {
  const air = THREE.MathUtils.smoothstep(airborne, 0, 1) * (1 - flying);
  const ground = 1 - flying - air;
  const open = air * (1 - tuck);
  return {
    stand: ground * (1 - running) * (1 - stance),
    stance: ground * (1 - running) * stance,
    run: ground * running,
    "rise-left": open * (1 - falling) * (1 - rightKnee),
    "rise-right": open * (1 - falling) * rightKnee,
    "fall-left": open * falling * (1 - rightKnee),
    "fall-right": open * falling * rightKnee,
    tuck: air * tuck,
    fly: flying * (1 - cruising),
    "fly-slow": flying * cruising * (1 - fast),
    "fly-fast": flying * cruising * fast,
  };
}

export class ModelMoves {
  private readonly mixer: THREE.AnimationMixer;
  private readonly actions: ReadonlyMap<MoveName, THREE.AnimationAction>;
  private mix: Mix = { running: 0, stance: 0, airborne: 0, falling: 0, rightKnee: 0, tuck: 0, flying: 0, cruising: 0, fast: 0 };
  private nextKnee: 0 | 1 = 0;
  /** He comes out of the feet beam: he falls, whatever his speed, until he lands or jumps (spec reading 4). */
  private leavesBeam = false;
  /** Seconds he has stood still by now. */
  private stillFor = 0;

  /** The clips have passed `requireMoves`. */
  constructor(body: THREE.Object3D, clips: readonly THREE.AnimationClip[]) {
    this.mixer = new THREE.AnimationMixer(body);
    this.actions = new Map(MOVES.map((name) => [name, this.mixer.clipAction(clips.find((c) => c.name === name)!).play()]));
    for (const action of this.actions.values()) action.timeScale = 0;
    this.show(this.mix, 0);
  }

  /** He jumps: from now on he raises his other knee. */
  jump(): void {
    this.nextKnee = this.nextKnee === 0 ? 1 : 0;
    this.leavesBeam = false;
    if (this.mix.airborne === 0) this.mix = { ...this.mix, rightKnee: this.nextKnee };
  }

  /** He stands or runs, as fast as the game moves him. `busy`: he strikes or is hit, so he does not stand still. */
  onGround(speed: number, busy: boolean, dt: number): void {
    const runs = speed > MOVING_SPEED;
    this.leavesBeam = false;
    this.stillFor = runs || busy ? 0 : this.stillFor + dt;
    this.setPace(1, Math.min(MODEL_MOVES.fastestRun, speed / MODEL_MOVES.runStepSpeed));
    const next = this.backOnGround(runs ? 1 : 0, dt);
    this.show(runs ? next : { ...next, stance: this.nextStance(dt) }, dt);
  }

  /** The stance starts from its first moment, where his feet stand as they do in the standing move. */
  private nextStance(dt: number): number {
    const { stanceAfterSeconds, intoStanceSeconds, outOfStanceSeconds } = MODEL_MOVES;
    if (this.stillFor < stanceAfterSeconds) return towards(this.mix.stance, 0, dt, outOfStanceSeconds);
    if (this.mix.stance === 0) this.actions.get("stance")!.time = 0;
    return towards(this.mix.stance, 1, dt, intoStanceSeconds);
  }

  /** He goes to the standing pose and holds it still. */
  holdStanding(dt: number): void {
    this.setPace(0, 0);
    this.stillFor = 0;
    this.show({ ...this.backOnGround(0, dt), stance: this.nextStance(dt) }, dt);
  }

  /** He jumps or falls. `climb` is his speed upwards in m/s, `tuck` how far the flip rolls him up. His run waits for him to land. */
  inAir(climb: number, tuck: number, dt: number): void {
    const { allInPoseSpeed, intoAirSeconds, outOfAirSeconds, otherKneeSeconds, otherWaySeconds } = MODEL_MOVES;
    const falling = this.leavesBeam ? 1 : THREE.MathUtils.smoothstep(-climb, -allInPoseSpeed, allInPoseSpeed);
    this.setPace(0, 0);
    this.stillFor = 0;
    this.show({
      ...this.mix,
      airborne: towards(this.mix.airborne, 1, dt, intoAirSeconds),
      falling: this.mix.airborne === 0 ? falling : towards(this.mix.falling, falling, dt, otherWaySeconds),
      rightKnee: towards(this.mix.rightKnee, this.nextKnee, dt, otherKneeSeconds),
      tuck,
      flying: towards(this.mix.flying, 0, dt, outOfAirSeconds),
    }, dt);
  }

  /** The feet beam flies him. Once he lies in that pose, the one he leaves it for is the falling pose. */
  inFlight(dt: number): void {
    this.leavesBeam = true;
    this.setPace(0, 0);
    this.stillFor = 0;
    const flying = towards(this.mix.flying, 1, dt, MODEL_MOVES.intoFlightSeconds);
    const next = flying === 1 ? { airborne: 1, falling: 1, rightKnee: this.nextKnee, tuck: 0 } : {};
    const cruising = towards(this.mix.cruising, 0, dt, MODEL_MOVES.intoFlightSeconds);
    this.show({ ...this.mix, ...next, flying, cruising }, dt);
  }

  /**
   * Spec 014 v3 behaviour 2: Flight (F) is casual. Hovering, he plays his own idle moves (standing, then his stance) in the
   * air. Moving, he takes Flight's slow pose, or its fast one with Shift. Each change is a blend over FLIGHT_BLEND_SECONDS.
   * Coming out of a feet beam here he stays in Flight, so no fall follows. `busy`: he strikes or is hit.
   */
  inNormalFlight(look: "hover" | "slow" | "fast", busy: boolean, dt: number): void {
    this.leavesBeam = false;
    if (look === "hover") {
      this.setPace(1, 0);
      this.stillFor = busy ? 0 : this.stillFor + dt;
      const idle = { ...this.backOnGround(0, dt), flying: towards(this.mix.flying, 0, dt, FLIGHT_BLEND_SECONDS) };
      this.show({ ...idle, stance: this.nextStance(dt) }, dt);
      return;
    }
    this.setPace(0, 0);
    this.stillFor = 0;
    const flying = towards(this.mix.flying, 1, dt, FLIGHT_BLEND_SECONDS);
    const cruising = towards(this.mix.cruising, 1, dt, FLIGHT_BLEND_SECONDS);
    const fast = towards(this.mix.fast, look === "fast" ? 1 : 0, dt, FLIGHT_BLEND_SECONDS);
    const next = flying === 1 ? { airborne: 1, falling: 1, rightKnee: this.nextKnee, tuck: 0 } : {};
    this.show({ ...this.mix, ...next, flying, cruising, fast }, dt);
  }

  private backOnGround(running: 0 | 1, dt: number): Mix {
    const { passSeconds, outOfAirSeconds, otherKneeSeconds } = MODEL_MOVES;
    return {
      ...this.mix,
      running: towards(this.mix.running, running, dt, passSeconds),
      airborne: towards(this.mix.airborne, 0, dt, outOfAirSeconds),
      rightKnee: towards(this.mix.rightKnee, this.nextKnee, dt, otherKneeSeconds),
      tuck: towards(this.mix.tuck, 0, dt, outOfAirSeconds),
      flying: towards(this.mix.flying, 0, dt, outOfAirSeconds),
    };
  }

  private setPace(stand: number, run: number): void {
    this.actions.get("stand")!.timeScale = stand;
    this.actions.get("stance")!.timeScale = stand;
    this.actions.get("run")!.timeScale = run;
  }

  private show(mix: Mix, dt: number): void {
    // He runs, jumps or flies straight out of the stance; it is over once nothing of it shows.
    const standsNoMore = mix.running === 1 || mix.airborne === 1 || mix.flying === 1;
    this.mix = standsNoMore ? { ...mix, stance: 0 } : mix;
    const share = shares(this.mix);
    for (const [name, action] of this.actions) action.setEffectiveWeight(share[name]);
    this.mixer.update(dt);
  }
}
