/**
 * Spec 004: the fight, one fixed step at a time. Runs after Simulation.step and holds everything about
 * combat: the Character's attacks and health, the Brute, its spawns, Del and End, and Run over.
 */
import {
  launchSlash,
  punchTargets,
  rayHitsTarget,
  readyCooldowns,
  stepSlash,
  tickCooldowns,
  tryAttack,
  type Cooldowns,
  type SlashState,
  type Vec3,
} from "./attacks";
import { CHARACTER_MAX_HP, PUNCH_DAMAGE, RUN_OVER_SECONDS, SLASH_DAMAGE, SLASH_LAUNCH_HEIGHT } from "./combatConfig";
import { BruteActor, pinPush, reachUpPush, shockwaveBlocked, shockwaveHits, shockwavePush, strikePush, type BruteStateLabel } from "./enemies/bruteActor";
import { BRUTE, BRUTE_TUNING } from "./enemies/bruteTuning";
import {
  bruteGone,
  initialSpawner,
  randomSpawnPoint,
  runOverRespawn,
  tickSpawner,
  togglePause,
  type SpawnerState,
} from "./enemies/spawn";
import { dealtDamage, initialHealth, isDead, takeDamage, tickHealth, tickRecentDamage, type HealthState } from "./health";
import { cameraForward, type Vec2 } from "./movement";
import type { Simulation } from "./simulation";

/** The camera's line of sight through the crosshair. */
export interface Aim {
  readonly origin: Vec3;
  /** Unit vector. */
  readonly direction: Vec3;
}

/** What the player did this step (mouse and test keys). Clicks and key presses are true on one step only. */
export interface CombatInput {
  readonly punch: boolean;
  readonly slash: boolean;
  /** Del: erase the Brute. */
  readonly erase: boolean;
  /** End: pause or resume Brute spawns. */
  readonly togglePause: boolean;
  /** Camera yaw: the punch goes where the camera faces. */
  readonly yaw: number;
  readonly aim: Aim;
}

export const NO_ACTION: CombatInput = {
  punch: false,
  slash: false,
  erase: false,
  togglePause: false,
  yaw: 0,
  aim: { origin: { x: 0, y: 0, z: 0 }, direction: { x: 0, y: 0, z: -1 } },
};

export interface ShockwaveEvent {
  readonly position: Vec3;
  readonly hitCharacter: boolean;
  /** 0 (none) to 1 (right next to it): how hard the camera shakes. */
  readonly cameraShake: number;
}

/** What happened this step, for the screen (effects) and for tests. */
export interface CombatEvents {
  readonly punched: boolean;
  readonly punchHit: boolean;
  readonly slashLaunched: boolean;
  readonly slashHitAt: Vec3 | null;
  readonly struck: boolean;
  readonly strikeHit: boolean;
  /** The strike was the reach-up punch, straight up (spec 005 item 11). */
  readonly struckUp: boolean;
  readonly shockwave: ShockwaveEvent | null;
  readonly knockedBack: boolean;
  readonly bruteSpawned: boolean;
  readonly bruteDefeated: boolean;
  readonly runOverStarted: boolean;
  readonly respawned: boolean;
}

const NO_EVENTS: CombatEvents = {
  punched: false,
  punchHit: false,
  slashLaunched: false,
  slashHitAt: null,
  struck: false,
  strikeHit: false,
  struckUp: false,
  shockwave: null,
  knockedBack: false,
  bruteSpawned: false,
  bruteDefeated: false,
  runOverStarted: false,
  respawned: false,
};

/** The Brute as the screen and the F3 panel see it. */
export interface BruteView {
  readonly position: Vec3;
  readonly hp: number;
  readonly maxHp: number;
  readonly state: BruteStateLabel;
  /** 0 to 1 while winding up. */
  readonly windUp: number;
  /** Feet height above the ground plane, in metres (spec 005 item 16). */
  readonly feetHeight: number;
}

export interface CombatOptions {
  /** Numbers in [0, 1); Math.random in the game, a seeded one in tests. */
  readonly random?: () => number;
  /** Where the next Brute spawns (default: a random open spot at least 15 m away). */
  readonly pickSpawn?: (random: () => number, player: Vec2) => Vec2;
}

/** What made a shockwave: a leap or jump landing, the end of a pin, or a leap touching the Character's side. */
type ShockwaveKind = "landing" | "pin" | "side" | "ringOnly";

/** Float slack when counting the pinned moment down in fixed steps. */
const PIN_EPSILON = 1e-9;
/** How far the crosshair looks for something to aim at, in metres. */
const AIM_MAX_DISTANCE = 100;
/** Closer than this to the launch point, the aim point gives no useful direction; fly along the sight line. */
const MIN_AIM_LENGTH = 0.5;

export class Combat {
  private healthNow: HealthState = initialHealth();
  private trail: number = CHARACTER_MAX_HP;
  private cooldowns: Cooldowns = readyCooldowns();
  private slashList: readonly SlashState[] = [];
  private actor: BruteActor | null = null;
  private spawner: SpawnerState = initialSpawner();
  private runOverLeft = 0;
  /** Seconds left of the pinned moment under a leap (spec 005 item 9). */
  private pinLeft = 0;
  /** The current leap already hit the Character from the side, so its landing hits nothing (spec 005 v1.4). */
  private leapHitDone = false;
  private readonly random: () => number;
  private readonly pickSpawn: (random: () => number, player: Vec2) => Vec2;

  constructor(
    private readonly sim: Simulation,
    options: CombatOptions = {},
  ) {
    this.random = options.random ?? Math.random;
    this.pickSpawn = options.pickSpawn ?? randomSpawnPoint;
  }

  get health(): HealthState {
    return this.healthNow;
  }

  /** The lighter "recent damage" strip behind the health bar, in HP. */
  get recentDamage(): number {
    return this.trail;
  }

  /** The "Run over" message is showing; the Character takes no input. */
  get runOver(): boolean {
    return this.runOverLeft > 0;
  }

  get spawnPaused(): boolean {
    return this.spawner.paused;
  }

  get slashes(): readonly SlashState[] {
    return this.slashList;
  }

  get brute(): BruteView | null {
    const a = this.actor;
    if (!a) return null;
    return { position: a.position, hp: a.hp, maxHp: BRUTE.maxHp, state: a.state, windUp: a.windUp, feetHeight: a.feetHeight };
  }

  step(input: CombatInput, dt: number): CombatEvents {
    let events: CombatEvents = NO_EVENTS;
    // The test keys work at any time, also while "Run over" shows.
    this.handleTestKeys(input);
    if (this.runOver) {
      this.runOverLeft = Math.max(0, this.runOverLeft - dt);
      if (this.runOver) return events;
      this.finishRunOver();
      events = { ...events, respawned: true };
    }
    this.healthNow = tickHealth(this.healthNow, dt);
    this.trail = tickRecentDamage(this.trail, this.healthNow.hp, dt);
    this.cooldowns = tickCooldowns(this.cooldowns, dt);
    events = { ...events, ...this.tickSpawns(dt) };
    events = { ...events, ...this.attack(input) };
    events = { ...events, ...this.flySlashes(dt) };
    events = { ...events, ...this.stepBrute(dt) };
    if (this.actor?.defeated) {
      this.removeBrute();
      this.spawner = bruteGone(this.spawner);
      events = { ...events, bruteDefeated: true };
    }
    if (isDead(this.healthNow)) {
      this.runOverLeft = RUN_OVER_SECONDS;
      events = { ...events, runOverStarted: true };
    }
    return events;
  }

  private handleTestKeys(input: CombatInput): void {
    if (input.erase && this.actor) {
      this.removeBrute();
      this.spawner = bruteGone(this.spawner);
    }
    if (input.togglePause) this.spawner = togglePause(this.spawner, this.actor !== null);
  }

  private tickSpawns(dt: number): Partial<CombatEvents> {
    const { state, spawnNow } = tickSpawner(this.spawner, dt, this.actor !== null);
    this.spawner = state;
    if (!spawnNow) return {};
    const { x, z } = this.sim.state.position;
    this.actor = new BruteActor(this.sim, this.pickSpawn(this.random, { x, z }));
    this.leapHitDone = false;
    return { bruteSpawned: true };
  }

  private attack(input: CombatInput): Partial<CombatEvents> {
    let events: Partial<CombatEvents> = {};
    if (this.sim.state.pinned) return events;
    if (input.punch) {
      const punch = tryAttack(this.cooldowns, "punch");
      this.cooldowns = punch.cooldowns;
      if (punch.fired) {
        const hit = this.actor !== null && punchTargets(this.sim.state.position, cameraForward(input.yaw), [this.actor.target]).length > 0;
        if (hit) this.hitBrute(PUNCH_DAMAGE);
        events = { punched: true, punchHit: hit };
      }
    }
    if (input.slash) {
      const slash = tryAttack(this.cooldowns, "slash");
      this.cooldowns = slash.cooldowns;
      if (slash.fired) {
        const from = this.launchPoint();
        this.slashList = [...this.slashList, launchSlash(from, this.slashDirection(from, input.aim))];
        events = { ...events, slashLaunched: true };
      }
    }
    return events;
  }

  private launchPoint(): Vec3 {
    const p = this.sim.state.position;
    return { x: p.x, y: p.y + SLASH_LAUNCH_HEIGHT, z: p.z };
  }

  /** From the Character toward what the crosshair is on: the first obstacle or Enemy along the camera's sight line. */
  private slashDirection(from: Vec3, aim: Aim): Vec3 {
    const wall = this.sim.freeDistance(aim.origin, aim.direction, AIM_MAX_DISTANCE);
    const enemy = this.actor ? rayHitsTarget(aim.origin, aim.direction, AIM_MAX_DISTANCE, this.actor.target, 0) : null;
    const distance = Math.min(wall, enemy ?? Infinity);
    const point = {
      x: aim.origin.x + aim.direction.x * distance,
      y: aim.origin.y + aim.direction.y * distance,
      z: aim.origin.z + aim.direction.z * distance,
    };
    const d = { x: point.x - from.x, y: point.y - from.y, z: point.z - from.z };
    const length = Math.hypot(d.x, d.y, d.z);
    return length < MIN_AIM_LENGTH ? aim.direction : { x: d.x / length, y: d.y / length, z: d.z / length };
  }

  private flySlashes(dt: number): Partial<CombatEvents> {
    const targets = this.actor ? [this.actor.target] : [];
    const obstacle = (from: Vec3, direction: Vec3, max: number): number => this.sim.freeDistance(from, direction, max);
    let hitAt: Vec3 | null = null;
    const flying: SlashState[] = [];
    for (const slash of this.slashList) {
      const result = stepSlash(slash, dt, targets, obstacle);
      if (result.hitId !== null && this.actor) {
        this.hitBrute(SLASH_DAMAGE);
        hitAt = result.hitAt;
      }
      if (result.slash) flying.push(result.slash);
    }
    this.slashList = flying;
    return hitAt ? { slashHitAt: hitAt } : {};
  }

  private stepBrute(dt: number): Partial<CombatEvents> {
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
      this.healthNow = takeDamage(this.healthNow, BRUTE_TUNING.strikeDamage);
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
      this.healthNow = takeDamage(this.healthNow, BRUTE_TUNING.shockwaveDamage);
      const push = kind === "pin" && this.actor ? pinPush(this.actor.facing) : shockwavePush(landing, player);
      this.sim.knockback(push);
    }
    // The side hit happens in the air: the ring shows where the Brute lands, not here.
    if (kind === "side") return { knockedBack: true };
    const distance = Math.hypot(player.x - landing.x, player.y - landing.y, player.z - landing.z);
    const cameraShake = Math.max(0, 1 - distance / BRUTE_TUNING.cameraShakeRadius);
    return { shockwave: { position: landing, hitCharacter, cameraShake }, knockedBack: hitCharacter };
  }

  private hitBrute(damage: number): void {
    this.actor?.takeDamage(damage);
    this.healthNow = dealtDamage(this.healthNow);
  }

  private removeBrute(): void {
    if (this.pinLeft > 0) this.endPin();
    this.actor?.dispose();
    this.actor = null;
    this.leapHitDone = false;
  }

  /** After Run over: the Character back at the start with full health; the Brute comes back at a new spot unless paused. */
  private finishRunOver(): void {
    this.sim.respawn();
    this.healthNow = initialHealth();
    this.trail = CHARACTER_MAX_HP;
    this.cooldowns = readyCooldowns();
    this.slashList = [];
    this.removeBrute();
    this.spawner = runOverRespawn(this.spawner);
  }
}
