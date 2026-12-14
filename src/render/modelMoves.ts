/**
 * Spec 008d: how a model with bones stands and runs. The moves come from a file of their own, apart from the body, so
 * another body with the same bones plays them too.
 */
import * as THREE from "three";

/** The names of the moves in the file. */
const STAND = "stand";
const RUN = "run";

/** Change how the moves play here; nothing else repeats these numbers. */
export const MODEL_MOVES = {
  /** The speed over the ground, in m/s, that fits the run's steps at its own pace. */
  runStepSpeed: 5.6,
  /** The run plays at most this many times its own pace (the user, 2026-12-14). */
  fastestRun: 2,
  /** Seconds to pass between standing and running. */
  passSeconds: 0.15,
  /** From this speed over the ground, in m/s, he runs; it is also where he starts to turn the way he moves. */
  runsFrom: 0.5,
} as const;

/** Turns a file that cannot play the moves into a failed load (criterion 10): a move or a bone is missing. */
export function requireMoves(body: THREE.Object3D, clips: readonly THREE.AnimationClip[]): void {
  for (const name of [STAND, RUN]) {
    const clip = clips.find((c) => c.name === name);
    if (!clip) throw new Error(`the moves file has no "${name}"`);
    for (const track of clip.tracks) {
      const bone = THREE.PropertyBinding.parseTrackName(track.name).nodeName;
      if (!(body.getObjectByName(bone) instanceof THREE.Bone)) throw new Error(`the model has no bone "${bone}", which "${name}" needs`);
    }
  }
}

export class ModelMoves {
  private readonly mixer: THREE.AnimationMixer;
  private readonly stand: THREE.AnimationAction;
  private readonly run: THREE.AnimationAction;
  /** How much of the pose is the run: 0 stands, 1 runs. */
  private running = 0;

  /** The clips have passed `requireMoves`. */
  constructor(body: THREE.Object3D, clips: readonly THREE.AnimationClip[]) {
    this.mixer = new THREE.AnimationMixer(body);
    const play = (name: string): THREE.AnimationAction => this.mixer.clipAction(clips.find((c) => c.name === name)!).play();
    this.stand = play(STAND);
    this.run = play(RUN);
    this.advance(0, 0);
  }

  /** He stands or runs, as fast as the game moves him. */
  onGround(speed: number, dt: number): void {
    this.stand.timeScale = 1;
    this.run.timeScale = Math.min(MODEL_MOVES.fastestRun, speed / MODEL_MOVES.runStepSpeed);
    this.advance(speed > MODEL_MOVES.runsFrom ? 1 : 0, dt);
  }

  /** He goes to the standing pose and holds it still. */
  holdStanding(dt: number): void {
    this.stand.timeScale = 0;
    this.advance(0, dt);
  }

  private advance(towards: 0 | 1, dt: number): void {
    const most = dt / MODEL_MOVES.passSeconds;
    this.running += THREE.MathUtils.clamp(towards - this.running, -most, most);
    this.run.setEffectiveWeight(this.running);
    this.stand.setEffectiveWeight(1 - this.running);
    this.mixer.update(dt);
  }
}
