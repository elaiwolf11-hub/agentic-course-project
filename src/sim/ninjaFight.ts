/**
 * Spec 006: the Ninja's side of the fight, one fixed step at a time: its spawns, Insert and Home, its plan and
 * body, and its shurikens. Combat owns it, gives it the camera view and applies what it does to the Character.
 */
import { KNOCK_LIFT } from "./enemies/knock";
import type { Target, Vec3 } from "./attacks";
import { assassinationPush, NinjaActor, type NinjaStateLabel } from "./enemies/ninjaActor";
import type { HookLine } from "./enemies/ninjaBody";
import { createHideSpotFinder } from "./enemies/ninjaSpots";
import { NINJA, NINJA_TUNING } from "./enemies/ninjaTuning";
import { stepShuriken, throwShuriken, type ShurikenState } from "./enemies/shuriken";
import { bruteGone, initialSpawner, runOverRespawn, spawnClearOf, tickSpawner, togglePause, type SpawnerState } from "./enemies/spawn";
import { BODY_HEIGHT, CHARACTER_RADIUS } from "./config";
import type { Vec2 } from "./movement";
import type { CameraView } from "./sight";
import type { Simulation } from "./simulation";

/** The Ninja as the screen and the F3 panel see it. */
export interface NinjaView {
  readonly position: Vec3;
  readonly hp: number;
  readonly maxHp: number;
  readonly state: NinjaStateLabel;
  readonly feetHeight: number;
  readonly seen: boolean;
  readonly inShadow: boolean;
  readonly hookLine: HookLine | null;
  /** Spec 007a reading 5: pushed by the knock-away (F3 `Ninja knocked: yes|no`). */
  readonly knocked?: boolean;
  /** Spec 007a-2: stunned by a Spirit Warrior blow (F3 `Ninja stunned: yes|no`). */
  readonly stunned?: boolean;
}

/** What the Ninja did to the Character this step, for Combat to apply, and what happened, for the screen. */
export interface NinjaStepOutcome {
  readonly damage: number;
  readonly push: Vec3 | null;
  readonly spawned: boolean;
  readonly defeated: boolean;
  readonly lunged: boolean;
  readonly assassinationHit: boolean;
  readonly shurikenThrown: boolean;
  readonly shurikenHit: boolean;
}

const QUIET: NinjaStepOutcome = {
  damage: 0,
  push: null,
  spawned: false,
  defeated: false,
  lunged: false,
  assassinationHit: false,
  shurikenThrown: false,
  shurikenHit: false,
};

export class NinjaFight {
  private actor: NinjaActor | null = null;
  private spawner: SpawnerState = initialSpawner();
  private shurikenList: readonly ShurikenState[] = [];
  private nextShurikenId = 1;
  private readonly findHideSpot: (player: Vec2) => Vec2 | null;

  constructor(
    private readonly sim: Simulation,
    private readonly random: () => number,
    private readonly pickSpawn: (random: () => number, player: Vec2) => Vec2,
    /** Where the other Enemy (the Brute) stands now, so the Ninja never spawns inside it. */
    private readonly otherEnemyAt: () => Vec3 | null = () => null,
  ) {
    this.findHideSpot = createHideSpotFinder((from, direction, max) => sim.freeDistance(from, direction, max));
  }

  get view(): NinjaView | null {
    const a = this.actor;
    if (!a) return null;
    return {
      position: a.position,
      hp: a.hp,
      maxHp: NINJA.maxHp,
      state: a.state,
      feetHeight: a.feetHeight,
      seen: a.seen,
      inShadow: a.inShadow,
      hookLine: a.hookLine,
      knocked: a.knocked,
      stunned: a.stunned,
    };
  }

  get spawnPaused(): boolean {
    return this.spawner.paused;
  }

  get shurikens(): readonly ShurikenState[] {
    return this.shurikenList;
  }

  /** Its body for the Character's attacks, or null when there is no Ninja. */
  get target(): Target | null {
    return this.actor?.target ?? null;
  }

  /** Insert erases it (not a defeat); Home pauses or resumes its spawns (item 20). */
  handleKeys(erase: boolean, toggle: boolean): void {
    if (erase && this.actor) {
      this.remove();
      this.spawner = bruteGone(this.spawner);
    }
    if (toggle) this.spawner = togglePause(this.spawner, this.actor !== null);
  }

  /** Spec 007a-4: a fresh Ninja at `spot` with its feet at `feetHeight` (metres), in place of the one there. */
  place(spot: Vec2, feetHeight: number): void {
    this.remove();
    this.actor = new NinjaActor(this.sim, spot, this.findHideSpot, feetHeight);
  }

  /** Spec 007a-4: hold the Ninja calm or let it go; false when there is no Ninja. */
  hold(on: boolean): boolean {
    if (!this.actor) return false;
    this.actor.hold(on);
    return true;
  }

  /** Spec 007a-4 reading 6: false when there is no Ninja. */
  get held(): boolean {
    return this.actor?.held ?? false;
  }

  hit(damage: number): void {
    this.actor?.takeDamage(damage);
  }

  /** Spec 007a: the knock-away pushes the Ninja `distance` m along `direction` (flat unit vector); no Ninja, no-op. */
  knock(direction: Vec2, distance: number, lift = KNOCK_LIFT): void {
    this.actor?.knock(direction, distance, lift);
  }

  /** Spec 007a-2: a Spirit Warrior blow stuns the Ninja for `seconds`; no Ninja, no-op. */
  stun(seconds: number): void {
    this.actor?.stun(seconds);
  }

  step(view: CameraView, dt: number): NinjaStepOutcome {
    let outcome = this.tickSpawns(dt);
    // A Ninja the Character's attacks took to 0 HP this step goes before it can act again.
    if (this.actor?.defeated) {
      this.remove();
      this.spawner = bruteGone(this.spawner);
      return { ...outcome, defeated: true };
    }
    if (this.actor) outcome = this.stepActor(this.actor, view, dt, outcome);
    return this.flyShurikens(dt, outcome);
  }

  /** After Run over: it comes back at once at a new spot, unless its spawns are paused. */
  runOver(): void {
    this.remove();
    this.spawner = runOverRespawn(this.spawner);
  }

  private tickSpawns(dt: number): NinjaStepOutcome {
    const { state, spawnNow } = tickSpawner(this.spawner, dt, this.actor !== null);
    this.spawner = state;
    if (!spawnNow) return QUIET;
    const { x, z } = this.sim.state.position;
    this.actor = new NinjaActor(this.sim, spawnClearOf(this.pickSpawn, this.random, { x, z }, this.otherEnemyAt()), this.findHideSpot);
    return { ...QUIET, spawned: true };
  }

  private stepActor(actor: NinjaActor, view: CameraView, dt: number, outcome: NinjaStepOutcome): NinjaStepOutcome {
    const player = this.sim.state.position;
    const result = actor.step(player, view, dt);
    let next = { ...outcome, lunged: result.lunged };
    if (result.lungeHit) {
      next = {
        ...next,
        damage: next.damage + NINJA_TUNING.assassinateDamage,
        push: assassinationPush(actor.position, player),
        assassinationHit: true,
      };
    }
    if (result.thrown) {
      const shuriken = throwShuriken(this.nextShurikenId, result.thrown.from, result.thrown.at);
      if (shuriken) {
        this.nextShurikenId += 1;
        this.shurikenList = [...this.shurikenList, shuriken];
        next = { ...next, shurikenThrown: true };
      }
    }
    return next;
  }

  private flyShurikens(dt: number, outcome: NinjaStepOutcome): NinjaStepOutcome {
    if (this.shurikenList.length === 0) return outcome;
    const character: Target = { id: 0, position: this.sim.state.position, radius: CHARACTER_RADIUS, halfHeight: BODY_HEIGHT / 2 };
    const obstacle = (from: Vec3, direction: Vec3, max: number): number => this.sim.freeDistance(from, direction, max);
    let next = outcome;
    const flying: ShurikenState[] = [];
    for (const shuriken of this.shurikenList) {
      const result = stepShuriken(shuriken, dt, character, obstacle);
      if (result.hitCharacter) next = { ...next, damage: next.damage + NINJA_TUNING.shurikenDamage, shurikenHit: true };
      if (result.shuriken) flying.push(result.shuriken);
    }
    this.shurikenList = flying;
    return next;
  }

  /** Takes the Ninja out; its shurikens in flight go with it (item 21). */
  private remove(): void {
    this.actor?.dispose();
    this.actor = null;
    this.shurikenList = [];
  }
}
