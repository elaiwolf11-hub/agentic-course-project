/**
 * Spec 006: one Ninja on the Stage. Joins its senses (seen, in shadow, the line to the Character), its plan
 * (ninjaBrain.ts) and its body (ninjaBody.ts). Combat owns it and applies what it does to the Character.
 */
import { KNOCK_LIFT } from "./knock";
import type { Target, Vec3 } from "../attacks";
import type { Vec2 } from "../movement";
import { inShadow, isSeen, lineClear, type CameraView } from "../sight";
import type { Simulation } from "../simulation";
import { endLunge, initialNinjaBrain, stepNinjaBrain, type NinjaBrainState } from "./ninjaBrain";
import { HAND_HEIGHT, NinjaBody, type HookLine } from "./ninjaBody";
import { findThrowSpot } from "./throwSpots";
import { NINJA, NINJA_TUNING as T } from "./ninjaTuning";

export type NinjaStateLabel = "hiding" | "stalking" | "assassinating" | "throwing" | "moving to throw" | "wall-running" | "grappling" | "held";

/** The id the Ninja's body has for the Character's attacks (the Brute's is 1). */
export const NINJA_TARGET_ID = 2;

export interface NinjaStepResult {
  /** A shuriken leaves its hand this step: from where, at what. */
  readonly thrown: { readonly from: Vec3; readonly at: Vec3 } | null;
  /** Its lunge touched the Character this step. */
  readonly lungeHit: boolean;
  /** It started a lunge this step. */
  readonly lunged: boolean;
}

/** The top of the head, where shadow is checked (reading 5): a hair below the very top. */
const HEAD_DROP = 0.05;
const EPSILON = 1e-9;

/** Reading 6: a small push away from the Ninja, along the ground and a little up. */
export function assassinationPush(ninja: Vec3, player: Vec3): Vec3 {
  const dx = player.x - ninja.x;
  const dz = player.z - ninja.z;
  const length = Math.hypot(dx, dz);
  const away = length > EPSILON ? { x: dx / length, z: dz / length } : { x: 1, z: 0 };
  return { x: away.x * T.assassinatePushSpeed, y: T.assassinatePushLift, z: away.z * T.assassinatePushSpeed };
}

function flatUnit(v: Vec3): Vec2 {
  const length = Math.hypot(v.x, v.z);
  return length > EPSILON ? { x: v.x / length, z: v.z / length } : { x: 0, z: -1 };
}

export class NinjaActor {
  private readonly body: NinjaBody;
  private brain: NinjaBrainState = initialNinjaBrain();
  private hpNow: number = NINJA.maxHp;
  private seenNow = false;
  private shadowNow = false;
  private hitSinceLastStep = false;
  private touchedLastStep = false;
  /** Spec 007a-4: held by the debug hook: no plan, no move of its own; blows and pushes still move it. */
  private heldNow = false;

  constructor(
    private readonly sim: Simulation,
    spawn: Vec2,
    private readonly findHideSpot: (player: Vec2) => Vec2 | null,
    feetHeight = 0,
  ) {
    this.body = new NinjaBody(sim, spawn, feetHeight);
  }

  get position(): Vec3 {
    return this.body.position;
  }

  get feetHeight(): number {
    return this.body.feetHeight;
  }

  get hp(): number {
    return this.hpNow;
  }

  get defeated(): boolean {
    return this.hpNow <= 0;
  }

  get seen(): boolean {
    return this.seenNow;
  }

  get inShadow(): boolean {
    return this.shadowNow;
  }

  get hookLine(): HookLine | null {
    return this.body.hookLine;
  }

  /** What the F3 panel shows: held while held (spec 007a-4), the climb or pull while it lasts, otherwise its plan. */
  get state(): NinjaStateLabel {
    if (this.heldNow) return "held"; // spec 007a-4: a held Ninja follows no plan, so it shows none
    const motion = this.body.motion;
    if (motion === "wall-running" || motion === "grappling") return motion;
    return this.brain.mode;
  }

  /** Its body as the Character's attacks see it. */
  get target(): Target {
    return { id: NINJA_TARGET_ID, position: this.body.position, radius: NINJA.radius, halfHeight: NINJA.height / 2 };
  }

  /** Item 8: a hit also counts as being seen. */
  takeDamage(amount: number): void {
    this.hpNow = Math.max(0, this.hpNow - amount);
    this.hitSinceLastStep = true;
  }

  /** Spec 007a reading 5: pushed by the knock-away; it cannot move on its own, throw or lunge meanwhile. */
  get knocked(): boolean {
    return this.body.knocked;
  }

  /**
   * Spec 007a criteria 3 and 4: pushed `distance` m along `direction` (flat unit vector, away from the Character).
   * A wall-run, hook pull, lunge or perch ends; its plan carries on once it stands again. HP is untouched.
   */
  knock(direction: Vec2, distance: number, lift = KNOCK_LIFT): void {
    this.body.knock(direction, distance, lift);
    this.brain = endLunge(this.brain);
  }

  /** Spec 007a-2: stunned by a Spirit Warrior blow; it cannot move on its own, throw or lunge meanwhile. */
  get stunned(): boolean {
    return this.body.stunned;
  }

  /** Spec 007a-2 criteria 1 and 2: stunned for `seconds`; a lunge, wall-run or hook pull ends. Ignored while pushed. */
  stun(seconds: number): void {
    if (this.body.knocked) return;
    this.body.stun(seconds);
    this.brain = endLunge(this.brain);
  }

  get held(): boolean {
    return this.heldNow;
  }

  /** Spec 007a-4 behaviour 3: held, it stays where it is and starts nothing; let go, its plan carries on. */
  hold(on: boolean): void {
    this.heldNow = on;
    if (!on) return;
    this.body.holdStill();
    this.brain = endLunge(this.brain);
  }

  /** One fixed step: sense, plan, move. */
  step(player: Vec3, view: CameraView, dt: number): NinjaStepResult {
    const free = (from: Vec3, direction: Vec3, max: number): number => this.sim.freeDistance(from, direction, max);
    const self = this.body.position;
    const head = { x: self.x, y: self.y + NINJA.height / 2 - HEAD_DROP, z: self.z };
    this.shadowNow = inShadow(head, free);
    this.seenNow = isSeen(self, view, free, head);
    if (this.heldNow) return this.stepHeld(player, view, free, dt);
    const decision = stepNinjaBrain(
      this.brain,
      {
        self,
        player,
        seen: this.seenNow,
        wasHit: this.hitSinceLastStep,
        canAct: this.body.canAct,
        // 006c Reading 10: it throws when the line from its body centre is clear (throwLine defaults to this).
        lineToPlayer: lineClear(self, player, free),
        findThrowSpot: (from, at, skip) => findThrowSpot(from, at, free, skip),
        cameraForward: flatUnit(view.forward),
        lungeTouched: this.touchedLastStep,
        findHideSpot: this.findHideSpot,
      },
      dt,
    );
    this.brain = decision.state;
    this.hitSinceLastStep = false;
    // A knocked body cannot act (canAct is false), so the plan never throws or lunges while it is pushed.
    if (decision.startLunge) this.body.startLunge();
    const moved = this.body.step(decision.goal, player, dt);
    this.touchedLastStep = moved.lungeTouched;
    const now = this.body.position; // after this step's move, where the hand is drawn
    // 006b C1.7: the panel shows where it stands now, so seen and in shadow are judged there too.
    const nowHead = { x: now.x, y: now.y + NINJA.height / 2 - HEAD_DROP, z: now.z };
    this.shadowNow = inShadow(nowHead, free);
    this.seenNow = isSeen(now, view, free, nowHead);
    const hand = { x: now.x, y: now.y + HAND_HEIGHT, z: now.z };
    return {
      thrown: decision.throwAt ? { from: hand, at: decision.throwAt } : null,
      lungeHit: moved.lungeTouched,
      lunged: decision.startLunge,
    };
  }

  /** Held: no plan; only a push, a stun or gravity moves the body. Seen and in shadow are still judged. */
  private stepHeld(player: Vec3, view: CameraView, free: (from: Vec3, direction: Vec3, max: number) => number, dt: number): NinjaStepResult {
    this.hitSinceLastStep = false;
    this.touchedLastStep = false;
    this.body.step(null, player, dt);
    const now = this.body.position;
    const nowHead = { x: now.x, y: now.y + NINJA.height / 2 - HEAD_DROP, z: now.z };
    this.shadowNow = inShadow(nowHead, free);
    this.seenNow = isSeen(now, view, free, nowHead);
    return { thrown: null, lungeHit: false, lunged: false };
  }

  dispose(): void {
    this.body.dispose();
  }
}
