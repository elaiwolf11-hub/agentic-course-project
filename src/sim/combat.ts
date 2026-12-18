/**
 * Spec 004: the fight, one fixed step at a time. Runs after Simulation.step and holds everything about
 * combat: the Character's attacks and health, the Brute, its spawns, Del and End, and Run over.
 * Spec 011: Spirit Warrior's own moves live in SpiritFighter, and the Brute's body, pin and shockwaves in BruteFight;
 * Combat calls in at the same points of its step as before.
 */
import { KNOCK_LIFT } from "./enemies/knock";
import { launchSlash, punchTargets, readyCooldowns, stepSlash, tickCooldowns, tryAttack, type Cooldowns, type SlashState, type Target, type Vec3 } from "./attacks";
import { CHARACTER_MAX_HP, PUNCH_DAMAGE, RUN_OVER_SECONDS, SLASH_DAMAGE } from "./combatConfig";
import { STICKMAN_FIGURE, type FigureSpec } from "./figureSpec";
import { BRUTE_TARGET_ID } from "./enemies/bruteActor";
import { BruteFight } from "./bruteFight";
import { bruteGone, initialSpawner, randomSpawnPoint, spawnClearOf, runOverRespawn, tickSpawner, togglePause, type SpawnerState } from "./enemies/spawn";
import { dealtDamage, initialHealth, isDead, takeDamage, tickHealth, tickRecentDamage, type HealthState } from "./health";
import { cameraForward, type Vec2 } from "./movement";
import { NinjaFight, type NinjaView } from "./ninjaFight";
import { NINJA_TARGET_ID } from "./enemies/ninjaActor";
import type { ShurikenState } from "./enemies/shuriken";
import type { Simulation } from "./simulation";
import type { MoveSet } from "./characters";
import { characterMove, NO_MOVE_CLOCK, nextMoveClock, type CharacterMove, type MoveClock } from "./characterMove";
import type { KiState } from "./spiritKi";
import type { KiBlastState } from "./kiShots";
import { aimDirection, launchPoint, viewFromAim } from "./aimLine";
import type { FightHost } from "./fightHost";
import { SpiritFighter } from "./spiritFighter";

import { NO_EVENTS, type Aim, type BruteView, type CombatEvents, type CombatInput, type CombatOptions } from "./combatTypes";
import type { SimInput } from "./input";
export * from "./combatTypes";
export { pushOf } from "./spiritFighter";

export class Combat {
  private healthNow: HealthState = initialHealth();
  private trail: number = CHARACTER_MAX_HP;
  private cooldowns: Cooldowns = readyCooldowns();
  private slashList: readonly SlashState[] = [];
  /** Spec 005: the Brute, its pin and its shockwaves (BruteFight); Combat keeps its spawns. */
  private readonly bruteFight: BruteFight;
  private spawner: SpawnerState = initialSpawner();
  private runOverLeft = 0;
  private readonly random: () => number;
  private readonly pickSpawn: (random: () => number, player: Vec2) => Vec2;
  private readonly ninjaFight: NinjaFight | null;
  private readonly moves: MoveSet;
  /** Spec 008a: the figure whose hand point launches leave from. */
  private readonly figure: FigureSpec;
  /** Spec 011: Spirit Warrior's moves (combo, ki, ki blasts, feet beam); unused by the Test Character. */
  private readonly spirit: SpiritFighter;
  /** Spec 008a behaviour 2: the timed moves Spirit Warrior shows, and whether the feet beam flies him this step. */
  private moveClock: MoveClock = NO_MOVE_CLOCK;
  private flying = false;
  private hits = 0;

  constructor(
    private readonly sim: Simulation,
    options: CombatOptions = {},
  ) {
    this.random = options.random ?? Math.random;
    this.pickSpawn = options.pickSpawn ?? randomSpawnPoint;
    this.moves = options.moves ?? "punch-slash";
    this.figure = options.figure ?? STICKMAN_FIGURE;
    this.bruteFight = new BruteFight(sim, (damage) => this.hurt(damage));
    this.ninjaFight = options.withNinja ? new NinjaFight(sim, this.random, options.pickNinjaSpawn ?? randomSpawnPoint, () => this.bruteFight.position) : null;
    this.spirit = new SpiritFighter(this.host());
  }

  /** What Spirit Warrior's moves reach through: the Enemies as they are at each call. */
  private host(): FightHost {
    return {
      sim: this.sim,
      targets: () => this.targets(),
      hitTarget: (id, damage) => this.hitTarget(id, damage),
      knockTarget: (id, direction, distance, lift) => this.knockTarget(id, direction, distance, lift),
      isKnocked: (id) => this.isKnocked(id),
      isStunned: (id) => this.isStunned(id),
      stunTarget: (id, seconds) => this.stunTarget(id, seconds),
      launchPoint: () => this.launchPoint(),
      aimDirection: (from, aim, beyondFrom) => this.slashDirection(from, aim, beyondFrom),
    };
  }

  /** Spec 006: the Ninja, or null when there is none. */
  get ninja(): NinjaView | null {
    return this.ninjaFight?.view ?? null;
  }

  get ninjaSpawnPaused(): boolean {
    return this.ninjaFight?.spawnPaused ?? false;
  }

  get shurikens(): readonly ShurikenState[] {
    return this.ninjaFight?.shurikens ?? [];
  }

  /** Every Enemy body the Character's attacks can reach. */
  private targets(): Target[] {
    const list: Target[] = [];
    const brute = this.bruteFight.target;
    if (brute) list.push(brute);
    const ninja = this.ninjaFight?.target;
    if (ninja) list.push(ninja);
    return list;
  }

  private hitTarget(id: number, damage: number): void {
    if (id === BRUTE_TARGET_ID) this.hitBrute(damage);
    if (id === NINJA_TARGET_ID) {
      this.ninjaFight?.hit(damage);
      this.healthNow = dealtDamage(this.healthNow);
    }
  }

  /** Spec 007a: blows in the current combo (F3 `combo: N`); always 0 for the Test Character. */
  get comboCount(): number {
    return this.spirit.comboCount;
  }

  /** Spec 007b: Spirit Warrior's ki bar; null for the Test Character, which has none. */
  get ki(): KiState | null {
    return this.moves === "combo-knock" ? this.spirit.ki : null;
  }

  get kiBlasts(): readonly KiBlastState[] {
    return this.spirit.kiBlasts;
  }

  get health(): HealthState {
    return this.healthNow;
  }

  /** Spec 008d criterion 19: how many hits the Character took so far, also those that do not move it. */
  get hitsTaken(): number {
    return this.hits;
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
    return this.bruteFight.view;
  }

  /** Spec 007a-4: the Brute is held by the debug hook (false when there is no Brute). */
  get bruteHeld(): boolean {
    return this.bruteFight.held;
  }

  get ninjaHeld(): boolean {
    return this.ninjaFight?.held ?? false;
  }

  /** Spec 007a-4 behaviour 2: the Character at x, z with its feet at `feet` (metres), standing still; a pin ends. */
  placeCharacter(x: number, z: number, feet: number): void {
    this.bruteFight.releasePin();
    this.sim.place(x, z, feet);
  }

  /**
   * Spec 007a-4 behaviour 3: a fresh Enemy of `kind` at `spot` with its feet at `feet` (metres), in place of the one
   * there. Spawn timers and pauses are left as they are (reading 5). False when there is no Ninja in this fight.
   */
  placeEnemy(kind: "brute" | "ninja", spot: Vec2, feet: number): boolean {
    if (kind === "ninja") {
      if (!this.ninjaFight) return false;
      this.ninjaFight.place(spot, feet);
      return true;
    }
    this.bruteFight.place(spot, feet);
    return true;
  }

  /** Spec 007b reading 14 (debug hook): set Spirit Warrior's ki; false for the Test Character, which has none. */
  setKi(value: number): boolean {
    if (this.moves !== "combo-knock") return false;
    this.spirit.setKi(value);
    return true;
  }

  /** Spec 007a-4 behaviour 3: hold an Enemy calm, or let it go; false when there is no such Enemy. A pin ends quietly. */
  holdEnemy(kind: "brute" | "ninja", on: boolean): boolean {
    if (kind === "ninja") return this.ninjaFight?.hold(on) ?? false;
    return this.bruteFight.hold(on);
  }

  /** Spec 008a behaviour 2: the move Spirit Warrior is playing now and how far along it is, for his figure to show. */
  get move(): CharacterMove {
    return characterMove(this.moveClock, { pinned: this.sim.state.pinned, flying: this.flying });
  }

  /**
   * Spec 007c criterion 3 (verify 2, L4): call before the Simulation's step; returns the move keys for it
   * (SpiritFighter.beforeStep: a feet beam press drops them on the step it starts the beam).
   */
  beforeStep(move: SimInput, input: CombatInput): SimInput {
    return this.spirit.beforeStep(move, input);
  }

  step(input: CombatInput, dt: number): CombatEvents {
    const events = this.fight(input, dt);
    this.moveClock = nextMoveClock(this.moveClock, events, dt);
    this.flying = events.feetBeam !== undefined;
    return events;
  }

  private fight(input: CombatInput, dt: number): CombatEvents {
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
    events = { ...events, ...this.attack(input, dt) };
    events = { ...events, ...this.flySlashes(dt) };
    events = { ...events, ...this.spirit.flyKiBlasts(dt) };
    events = { ...events, ...this.bruteFight.step(dt) };
    // A Character the Brute just took to 0 HP takes nothing more from the Ninja this step.
    if (!isDead(this.healthNow)) events = { ...events, ...this.stepNinja(input, dt) };
    if (this.bruteFight.defeated) {
      this.bruteFight.remove();
      this.spawner = bruteGone(this.spawner);
      events = { ...events, bruteDefeated: true };
    }
    if (isDead(this.healthNow)) {
      this.runOverLeft = RUN_OVER_SECONDS;
      events = { ...events, runOverStarted: true };
    }
    return events;
  }

  private hurt(damage: number): void {
    this.healthNow = takeDamage(this.healthNow, damage);
    this.hits += 1;
  }

  private handleTestKeys(input: CombatInput): void {
    if (input.erase && this.bruteFight.present) {
      this.bruteFight.remove();
      this.spawner = bruteGone(this.spawner);
    }
    if (input.togglePause) this.spawner = togglePause(this.spawner, this.bruteFight.present);
    this.ninjaFight?.handleKeys(input.eraseNinja === true, input.toggleNinjaPause === true);
  }

  /** Spec 006: the Ninja's step; its lunge and shurikens land on the Character here. */
  private stepNinja(input: CombatInput, dt: number): Partial<CombatEvents> {
    if (!this.ninjaFight) return {};
    const out = this.ninjaFight.step(input.view ?? viewFromAim(input.aim), dt);
    if (out.damage > 0) this.hurt(out.damage);
    // Pinned under the Brute, the Character takes the damage but is not pushed (the pin's own shockwave throws it).
    if (out.push && !this.sim.state.pinned) this.sim.knockback(out.push);
    const events: Partial<CombatEvents> = {};
    const flags: [keyof CombatEvents, boolean][] = [
      ["ninjaSpawned", out.spawned],
      ["ninjaDefeated", out.defeated],
      ["ninjaLunged", out.lunged],
      ["assassinationHit", out.assassinationHit],
      ["shurikenThrown", out.shurikenThrown],
      ["shurikenHit", out.shurikenHit],
    ];
    return flags.reduce((acc, [key, on]) => (on ? { ...acc, [key]: true } : acc), events);
  }

  private tickSpawns(dt: number): Partial<CombatEvents> {
    const { state, spawnNow } = tickSpawner(this.spawner, dt, this.bruteFight.present);
    this.spawner = state;
    if (!spawnNow) return {};
    const { x, z } = this.sim.state.position;
    const ninja = this.ninjaFight?.target?.position ?? null;
    this.bruteFight.spawn(spawnClearOf(this.pickSpawn, this.random, { x, z }, ninja));
    return { bruteSpawned: true };
  }

  private attack(input: CombatInput, dt: number): Partial<CombatEvents> {
    if (this.moves === "combo-knock") return this.spirit.attack(input, dt);
    let events: Partial<CombatEvents> = {};
    if (this.sim.state.pinned) return events;
    // Spec 007a-3 reading 14 (criterion 5): Ctrl + left click does not punch for the Test Character either.
    if (input.punch) {
      const punch = tryAttack(this.cooldowns, "punch");
      this.cooldowns = punch.cooldowns;
      if (punch.fired) {
        // Spec 006 item 21: the punch hits every Enemy in its reach.
        const ids = punchTargets(this.sim.state.position, cameraForward(input.yaw), this.targets());
        for (const id of ids) this.hitTarget(id, PUNCH_DAMAGE);
        const hit = ids.length > 0;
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

  private knockTarget(id: number, direction: Vec2, distance: number, lift = KNOCK_LIFT): void {
    if (id === BRUTE_TARGET_ID) this.bruteFight.knock(direction, distance, lift);
    if (id === NINJA_TARGET_ID) this.ninjaFight?.knock(direction, distance, lift);
  }

  private isKnocked(id: number): boolean {
    if (id === BRUTE_TARGET_ID) return this.bruteFight.knocked;
    if (id === NINJA_TARGET_ID) return this.ninjaFight?.view?.knocked === true;
    return false;
  }

  private isStunned(id: number): boolean {
    if (id === BRUTE_TARGET_ID) return this.bruteFight.stunned;
    if (id === NINJA_TARGET_ID) return this.ninjaFight?.view?.stunned === true;
    return false;
  }

  /** Spec 007a-2 criterion 1: a landed blow stuns the Enemy. */
  private stunTarget(id: number, seconds: number): void {
    if (id === BRUTE_TARGET_ID) this.bruteFight.stun(seconds);
    if (id === NINJA_TARGET_ID) this.ninjaFight?.stun(seconds);
  }

  private launchPoint(): Vec3 {
    return launchPoint(this.sim, this.figure);
  }

  /** Toward what the crosshair is on (first obstacle or Enemy); `beyondFrom`: only Enemies past `from` (feet beam). */
  private slashDirection(from: Vec3, aim: Aim, beyondFrom = false): Vec3 {
    return aimDirection(this.sim, () => this.targets(), from, aim, beyondFrom);
  }

  private flySlashes(dt: number): Partial<CombatEvents> {
    const targets = this.targets();
    const obstacle = (from: Vec3, direction: Vec3, max: number): number => this.sim.freeDistance(from, direction, max);
    let hitAt: Vec3 | null = null;
    const flying: SlashState[] = [];
    for (const slash of this.slashList) {
      const result = stepSlash(slash, dt, targets, obstacle);
      if (result.hitId !== null) {
        this.hitTarget(result.hitId, SLASH_DAMAGE);
        hitAt = result.hitAt;
      }
      if (result.slash) flying.push(result.slash);
    }
    this.slashList = flying;
    return hitAt ? { slashHitAt: hitAt } : {};
  }

  private hitBrute(damage: number): void {
    this.bruteFight.takeDamage(damage);
    this.healthNow = dealtDamage(this.healthNow);
  }

  /** After Run over: the Character back at the start with full health; the Brute comes back at a new spot unless paused. */
  private finishRunOver(): void {
    this.sim.respawn();
    this.healthNow = initialHealth();
    this.trail = CHARACTER_MAX_HP;
    this.cooldowns = readyCooldowns();
    this.slashList = [];
    this.spirit.runOverReset();
    this.bruteFight.remove();
    this.spawner = runOverRespawn(this.spawner);
    this.ninjaFight?.runOver();
  }
}
