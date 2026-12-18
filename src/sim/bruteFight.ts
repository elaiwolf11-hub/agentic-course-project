/**
 * Spec 005: the Brute's side of the fight, one fixed step at a time: its body, its strikes, its leap's pin and its
 * shockwaves. Moved out of combat.ts (spec 011) so that file stays small, like NinjaFight; Combat owns it, keeps the
 * Brute's spawns and the Character's health, and calls in at the same points of its step as before.
 */
import type { Target, Vec3 } from "./attacks";
import type { BruteView, CombatEvents } from "./combatTypes";
import { BruteActor, pinPush, reachUpPush, shockwaveBlocked, shockwaveHits, shockwavePush, strikePush } from "./enemies/bruteActor";
import { BRUTE, BRUTE_TUNING } from "./enemies/bruteTuning";
import { KNOCK_LIFT } from "./enemies/knock";
import type { Vec2 } from "./movement";
import type { Simulation } from "./simulation";

/** What made a shockwave: a leap or jump landing, the end of a pin, or a leap touching the Character's side. */
type ShockwaveKind = "landing" | "pin" | "side" | "ringOnly";

/** Float slack when counting the pinned moment down in fixed steps. */
const PIN_EPSILON = 1e-9;

export class BruteFight {
  private actor: BruteActor | null = null;
  /** Seconds left of the pinned moment under a leap (spec 005 item 9). */
  private pinLeft = 0;
  /** The current leap already hit the Character from the side, so its landing hits nothing (spec 005 v1.4). */
  private leapHitDone = false;

  constructor(
    private readonly sim: Simulation,
    /** The Character takes this much damage (Combat's health and hit count). */
    private readonly hurt: (damage: number) => void,
  ) {}

  /** There is a Brute on the Stage. */
  get present(): boolean {
    return this.actor !== null;
  }

  get position(): Vec3 | null {
    return this.actor?.position ?? null;
  }

  get target(): Target | null {
    return this.actor?.target ?? null;
  }

  get defeated(): boolean {
    return this.actor?.defeated === true;
  }

  get knocked(): boolean {
    return this.actor?.knocked === true;
  }

  get stunned(): boolean {
    return this.actor?.stunned === true;
  }

  get view(): BruteView | null {
    const a = this.actor;
    if (!a) return null;
    return {
      position: a.position,
      hp: a.hp,
      maxHp: BRUTE.maxHp,
      state: a.state,
      windUp: a.windUp,
      feetHeight: a.feetHeight,
      knocked: a.knocked,
      stunned: a.stunned,
    };
  }

  /** Spec 007a-4: the Brute is held by the debug hook (false when there is no Brute). */
  get held(): boolean {
    return this.actor?.held ?? false;
  }

  /** A new Brute from the spawner at `spot`. */
  spawn(spot: Vec2): void {
    this.actor = new BruteActor(this.sim, spot);
    this.leapHitDone = false;
  }

  /** Spec 007a-4 behaviour 3: a fresh Brute at `spot` with its feet at `feet` (metres), in place of the one there. */
  place(spot: Vec2, feet: number): void {
    this.remove();
    this.actor = new BruteActor(this.sim, spot, feet);
  }

  /** Spec 007a-4 behaviour 3: hold the Brute calm, or let it go; false when there is none. A pin ends quietly. */
  hold(on: boolean): boolean {
    if (!this.actor) return false;
    if (on && this.pinLeft > 0) this.endPin();
    this.actor.hold(on);
    return true;
  }

  /** Spec 007a-4 behaviour 2: the Character is placed somewhere else; a pin ends. */
  releasePin(): void {
    if (this.pinLeft > 0) this.endPin();
  }

  takeDamage(damage: number): void {
    this.actor?.takeDamage(damage);
  }

  knock(direction: Vec2, distance: number, lift = KNOCK_LIFT): void {
    if (this.actor && !this.actor.defeated) this.actor.knock(direction, distance, lift);
  }

  stun(seconds: number): void {
    if (this.actor && !this.actor.defeated) this.actor.stun(seconds);
  }

  step(dt: number): Partial<CombatEvents> {
    if (!this.actor) return {};
    if (this.pinLeft > 0) return this.holdPin(dt);
    const result = this.actor.step(this.sim.state, dt);
    if (result.landedOnCharacter) {
      this.startPin();
      return { struck: result.struck, strikeHit: false };
    }
    let events: Partial<CombatEvents> = {
      struck: result.struck || result.reachedUp,
      strikeHit: result.strikeHit || result.reachUpHit,
      struckUp: result.reachedUp,
    };
    if (result.strikeHit || result.reachUpHit) {
      this.hurt(BRUTE_TUNING.strikeDamage);
      const push = result.reachUpHit ? reachUpPush : strikePush;
      this.sim.knockback(push(this.actor.position, this.sim.state.position, this.actor.facing));
      events = { ...events, knockedBack: true };
    }
    // One leap hits at most once (spec 005 v1.4): after a side hit its landing only shows the ring.
    if (result.sideHit) {
      events = { ...events, ...this.shockwave(this.actor.position, "side") };
      this.leapHitDone = true;
    }
    if (result.landedAt) {
      events = { ...events, ...this.shockwave(result.landedAt, this.leapHitDone ? "ringOnly" : "landing") };
      this.leapHitDone = false;
    }
    return events;
  }

  /** Spec 005 item 9: the leap came down on the Character: it is held under the Brute for a moment. */
  private startPin(): void {
    this.leapHitDone = false;
    this.pinLeft = BRUTE_TUNING.leap.pin;
    this.sim.pin();
    this.actor?.setPinning(true);
  }

  /** The Brute holds still on the pinned Character; when the moment ends, the shockwave throws it clear. */
  private holdPin(dt: number): Partial<CombatEvents> {
    this.pinLeft -= dt;
    if (this.pinLeft > PIN_EPSILON || !this.actor) return {};
    this.endPin();
    return this.shockwave(this.actor.position, "pin");
  }

  private endPin(): void {
    this.pinLeft = 0;
    this.sim.unpin();
    this.actor?.setPinning(false);
  }

  /**
   * "pin": the pinned Character is under the Brute, so the shockwave always reaches it, pushed the way the Brute leapt.
   * "side": the leap touched the Character's side, so it always reaches it, pushed away from the Brute.
   * "ringOnly": the leap already hit; its landing hits nothing.
   */
  private shockwave(landing: Vec3, kind: ShockwaveKind = "landing"): Partial<CombatEvents> {
    const player = this.sim.state.position;
    const free = (from: Vec3, direction: Vec3, max: number): number => this.sim.freeDistance(from, direction, max);
    const reaches = shockwaveHits(landing, player) && !shockwaveBlocked(landing, player, free);
    const hitCharacter = kind === "pin" || kind === "side" || (kind === "landing" && reaches);
    if (hitCharacter) {
      this.hurt(BRUTE_TUNING.shockwaveDamage);
      const push = kind === "pin" && this.actor ? pinPush(this.actor.facing) : shockwavePush(landing, player);
      this.sim.knockback(push);
    }
    // The side hit happens in the air: the ring shows where the Brute lands, not here.
    if (kind === "side") return { knockedBack: true };
    const distance = Math.hypot(player.x - landing.x, player.y - landing.y, player.z - landing.z);
    const cameraShake = Math.max(0, 1 - distance / BRUTE_TUNING.cameraShakeRadius);
    return { shockwave: { position: landing, hitCharacter, cameraShake }, knockedBack: hitCharacter };
  }

  /** The Brute leaves the Stage (erased, defeated, replaced or Run over); a pin ends first. */
  remove(): void {
    if (this.pinLeft > 0) this.endPin();
    this.actor?.dispose();
    this.actor = null;
    this.leapHitDone = false;
  }
}
