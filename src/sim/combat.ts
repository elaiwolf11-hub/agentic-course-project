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
import { BRUTE_TARGET_ID, BruteActor, pinPush, reachUpPush, shockwaveBlocked, shockwaveHits, shockwavePush, strikePush, type BruteStateLabel } from "./enemies/bruteActor";
import { BRUTE, BRUTE_TUNING } from "./enemies/bruteTuning";
import {
  bruteGone,
  initialSpawner,
  randomSpawnPoint,
  spawnClearOf,
  runOverRespawn,
  tickSpawner,
  togglePause,
  type SpawnerState,
} from "./enemies/spawn";
import { dealtDamage, initialHealth, isDead, takeDamage, tickHealth, tickRecentDamage, type HealthState } from "./health";
import { cameraForward, type Vec2 } from "./movement";
import { NinjaFight, type NinjaView } from "./ninjaFight";
import { NINJA_TARGET_ID } from "./enemies/ninjaActor";
import type { ShurikenState } from "./enemies/shuriken";
import type { CameraView } from "./sight";
import { flatAwayFrom, type Target } from "./attacks";
import type { Simulation } from "./simulation";
import type { MoveSet } from "./characters";
import { initialSpiritMoves, stepSpiritMoves, type SpiritMovesState, type SpiritStrike } from "./spiritMoves";
import { initialKi, isCharging, stepKi, type KiFired, type KiState } from "./spiritKi";
import { fireWave, launchKiBlast, stepKiBlast, type KiBlastState } from "./kiShots";
import {
  COMBO_BLOWS,
  BODY_HIT_STUN,
  FEET_BEAM_DAMAGE,
  FEET_BEAM_LENGTH,
  FEET_BEAM_SPEED,
  KI_BLAST_DAMAGE,
  KI_STILL_SPEED,
  LAST_BLOW_PUSH_DISTANCE,
  STUN_TIME,
  WAVE_DAMAGE,
} from "./spiritConfig";
import { beamTouches, distanceAlongAim, feetBeamDirection, nextBeamOn, pressedAgainstWall, stepBeamHits, towardAimPoint } from "./feetBeam";
import { BodyHits } from "./bodyHit";
import { BODY_HEIGHT } from "./config";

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
  /** Spec 006: Insert, erase the Ninja. */
  readonly eraseNinja?: boolean;
  /** Spec 006: Home, pause or resume Ninja spawns. */
  readonly toggleNinjaPause?: boolean;
  /** Spec 006: the camera as the Ninja's "seen" check uses it (default: the aim, with the game's opening and a 16:9 screen). */
  readonly view?: CameraView;
  /** Spec 007b (DRAFT): Q pressed (ki blast), C held (charge). */
  readonly kiBlast?: boolean;
  readonly charge?: boolean;
  /**
   * Spec 007b: a left click made with Ctrl held (then `punch` is false for it): Spirit Warrior's energy wave.
   * A right click with Ctrl is a plain `slash` (spec 007a-3 reading 14).
   */
  readonly ctrlLeft?: boolean;
  /** Spec 007c v3: Space went down with Ctrl since the last step (Spirit Warrior's feet beam). Plain Space is the jump. */
  readonly feetBeamPressed?: boolean;
  /** Spec 007c v3: that Ctrl + Space press is still held. */
  readonly feetBeamHeld?: boolean;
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
  /** Spec 006 (present only when they happen). */
  readonly ninjaSpawned?: boolean;
  readonly ninjaDefeated?: boolean;
  readonly ninjaLunged?: boolean;
  readonly assassinationHit?: boolean;
  readonly shurikenThrown?: boolean;
  readonly shurikenHit?: boolean;
  /** Spec 007a (present only when they happen): Spirit Warrior's blow number (1 to 5), knock-away, and finisher. */
  readonly blow?: number;
  readonly knockAway?: boolean;
  readonly finisher?: boolean;
  /** Spec 007b (present only when they happen): a ki blast left the hand, a ki blast hit an Enemy there, a wave fired. */
  readonly kiBlastFired?: boolean;
  readonly kiBlastHitAt?: Vec3;
  /** Spec 007c v3 behaviour 4: where a ki blast met a wall or the ground this step (present only then). */
  readonly kiBlastBurstAt?: Vec3;
  readonly wave?: WaveEvent;
  /** Spec 007c v3 (present on each step the feet beam fires): the beam this step. */
  readonly feetBeam?: FeetBeamEvent;
  /** Spec 007c v8 (N2 C): a clash shows. Where a body hit landed, or where an Enemy's hit ended the beam. */
  readonly bodyHitAt?: Vec3;
  readonly beamBrokenAt?: Vec3;
}

/** Spec 007c v3: the feet beam, from the feet to where it ends, and how many Enemies it hurt this step. */
export interface FeetBeamEvent {
  readonly from: Vec3;
  readonly to: Vec3;
  readonly hits: number;
}

/** Spec 007b: the energy wave's beam, from the hand to where it stopped. */
export interface WaveEvent {
  readonly from: Vec3;
  readonly to: Vec3;
  readonly hit: boolean;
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
  /** Spec 007a reading 5: pushed by the knock-away (F3 `Brute knocked: yes|no`). */
  readonly knocked?: boolean;
  /** Spec 007a-2: stunned by a Spirit Warrior blow (F3 `Brute stunned: yes|no`). */
  readonly stunned?: boolean;
}

/**
 * Spec 007a-2 behaviour 2 (reading 5): how far a Spirit Warrior strike pushes each Enemy it hits, or null when it
 * stuns instead. The knock-away and the finisher keep their push; the last blow of a combo pushes a short way.
 */
export function pushOf(strike: SpiritStrike): number | null {
  if (strike.pushDistance !== null) return strike.pushDistance;
  return strike.kind === "blow" && strike.blow === COMBO_BLOWS ? LAST_BLOW_PUSH_DISTANCE : null;
}

export interface CombatOptions {
  /** Numbers in [0, 1); Math.random in the game, a seeded one in tests. */
  readonly random?: () => number;
  /** Where the next Brute spawns (default: a random open spot at least 15 m away). */
  readonly pickSpawn?: (random: () => number, player: Vec2) => Vec2;
  /** Spec 006: a Ninja fights too (the game: yes; default no, so the Brute's own tests meet the Brute alone). */
  readonly withNinja?: boolean;
  /** Where the next Ninja spawns (default: a random open spot at least 15 m away). */
  readonly pickNinjaSpawn?: (random: () => number, player: Vec2) => Vec2;
  /** Spec 007a: the Character's moves (default: the Test Character's punch and slash). */
  readonly moves?: MoveSet;
}

/** What made a shockwave: a leap or jump landing, the end of a pin, or a leap touching the Character's side. */
type ShockwaveKind = "landing" | "pin" | "side" | "ringOnly";

/** Float slack when counting the pinned moment down in fixed steps. */
const PIN_EPSILON = 1e-9;
/** How far the crosshair looks for something to aim at, in metres. */
const AIM_MAX_DISTANCE = 100;
/** Closer than this to the launch point, the aim point gives no useful direction; fly along the sight line. */
const MIN_AIM_LENGTH = 0.5;
/** The camera's vertical opening (render/cameraRig: 70 degrees) and the screen shape when none is given. */
const DEFAULT_HALF_FOV_Y = (35 * Math.PI) / 180;
const DEFAULT_ASPECT = 16 / 9;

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
  private readonly ninjaFight: NinjaFight | null;
  private readonly moves: MoveSet;
  /** Spec 007a: Spirit Warrior's combo and knock-away cooldown (unused by the Test Character). */
  private spirit: SpiritMovesState = initialSpiritMoves();
  /** Spec 007a-2 reading 6: the Enemies (target ids) still flying from blow 5's short push. */
  private lastBlowPushed: readonly number[] = [];
  /** Spec 007b: Spirit Warrior's ki and the ki blasts in flight. */
  private kiNow: KiState = initialKi();
  private kiBlastList: readonly KiBlastState[] = [];
  private nextKiBlastId = 1;
  /** Spec 007c v3: the feet beam fires, the seconds until each touched Enemy's next hit, and the throws seen so far. */
  private beamOn = false;
  private beamTimers: ReadonlyMap<number, number> = new Map();
  private readonly bodyHits = new BodyHits();
  private beamBroken = false;
  private throwsSeen = 0;

  constructor(
    private readonly sim: Simulation,
    options: CombatOptions = {},
  ) {
    this.random = options.random ?? Math.random;
    this.pickSpawn = options.pickSpawn ?? randomSpawnPoint;
    this.moves = options.moves ?? "punch-slash";
    this.ninjaFight = options.withNinja ? new NinjaFight(sim, this.random, options.pickNinjaSpawn ?? randomSpawnPoint, () => this.actor?.position ?? null) : null;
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
    if (this.actor) list.push(this.actor.target);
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
    return this.spirit.combo.count;
  }

  /** Spec 007b: Spirit Warrior's ki bar; null for the Test Character, which has none. */
  get ki(): KiState | null {
    return this.moves === "combo-knock" ? this.kiNow : null;
  }

  get kiBlasts(): readonly KiBlastState[] {
    return this.kiBlastList;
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
  get bruteHeld(): boolean {
    return this.actor?.held ?? false;
  }

  get ninjaHeld(): boolean {
    return this.ninjaFight?.held ?? false;
  }

  /** Spec 007a-4 behaviour 2: the Character at x, z with its feet at `feet` (metres), standing still; a pin ends. */
  placeCharacter(x: number, z: number, feet: number): void {
    if (this.pinLeft > 0) this.endPin();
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
    this.removeBrute();
    this.actor = new BruteActor(this.sim, spot, feet);
    return true;
  }

  /** Spec 007b reading 14 (debug hook): set Spirit Warrior's ki; false for the Test Character, which has none. */
  setKi(value: number): boolean {
    if (this.moves !== "combo-knock") return false;
    this.kiNow = { ...this.kiNow, ki: value };
    return true;
  }

  /** Spec 007a-4 behaviour 3: hold an Enemy calm, or let it go; false when there is no such Enemy. A pin ends quietly. */
  holdEnemy(kind: "brute" | "ninja", on: boolean): boolean {
    if (kind === "ninja") return this.ninjaFight?.hold(on) ?? false;
    if (!this.actor) return false;
    if (on && this.pinLeft > 0) this.endPin();
    this.actor.hold(on);
    return true;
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
    events = { ...events, ...this.attack(input, dt) };
    events = { ...events, ...this.flySlashes(dt) };
    events = { ...events, ...this.flyKiBlasts(dt) };
    events = { ...events, ...this.stepBrute(dt) };
    // A Character the Brute just took to 0 HP takes nothing more from the Ninja this step.
    if (!isDead(this.healthNow)) events = { ...events, ...this.stepNinja(input, dt) };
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
    this.ninjaFight?.handleKeys(input.eraseNinja === true, input.toggleNinjaPause === true);
  }

  /** Spec 006: the Ninja's step; its lunge and shurikens land on the Character here. */
  private stepNinja(input: CombatInput, dt: number): Partial<CombatEvents> {
    if (!this.ninjaFight) return {};
    const out = this.ninjaFight.step(input.view ?? this.viewFromAim(input.aim), dt);
    if (out.damage > 0) this.healthNow = takeDamage(this.healthNow, out.damage);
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

  private viewFromAim(aim: Aim): CameraView {
    return { origin: aim.origin, forward: aim.direction, halfFovY: DEFAULT_HALF_FOV_Y, aspect: DEFAULT_ASPECT };
  }

  private tickSpawns(dt: number): Partial<CombatEvents> {
    const { state, spawnNow } = tickSpawner(this.spawner, dt, this.actor !== null);
    this.spawner = state;
    if (!spawnNow) return {};
    const { x, z } = this.sim.state.position;
    const ninja = this.ninjaFight?.target?.position ?? null;
    this.actor = new BruteActor(this.sim, spawnClearOf(this.pickSpawn, this.random, { x, z }, ninja));
    this.leapHitDone = false;
    return { bruteSpawned: true };
  }

  private attack(input: CombatInput, dt: number): Partial<CombatEvents> {
    if (this.moves === "combo-knock") return this.spiritAttack(input, dt);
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

  /**
   * Spec 007a: Spirit Warrior's blows (LMB) and knock-away (RMB, no crescent); nothing while pinned.
   * Spec 007b: then ki fills (strikes that hit give some), and Q's ki blast and Ctrl + LMB's wave fire if they can.
   * Spec 007b v4 reading 6: Ctrl + RMB has no super in its slot yet, so it is the normal knock-away.
   */
  private spiritAttack(input: CombatInput, dt: number): Partial<CombatEvents> {
    const canAct = !this.sim.state.pinned;
    const still = this.standingStill();
    // Spec 007b v7 reading 2: while charging, no blow and no knock-away come out (the ki moves are held back in stepKi).
    const charging = isCharging({ charge: input.charge === true, still, canAct });
    const melee = { left: input.punch && !charging, right: input.slash && !charging, canAct };
    const { state, strikes } = stepSpiritMoves(this.spirit, melee, dt);
    this.spirit = state;
    this.lastBlowPushed = this.lastBlowPushed.filter((id) => this.isKnocked(id));
    const struck = strikes.map((strike) => this.spiritStrike(strike, input.yaw));
    const meleeHits = struck.filter((e) => e.punchHit === true).length;
    const kiInput = {
      charge: input.charge === true,
      still,
      canAct,
      blast: input.kiBlast === true,
      wave: input.ctrlLeft === true,
      feetBeam: this.decideBeam(input, canAct && !charging),
      meleeHits,
    };
    const ki = stepKi(this.kiNow, kiInput, dt);
    this.kiNow = ki.state;
    const blows = struck.reduce<Partial<CombatEvents>>((events, e) => ({ ...events, ...e }), {});
    for (const id of this.bodyHits.landed((id) => this.isKnocked(id))) this.stunTarget(id, BODY_HIT_STUN);
    const beam = this.beamOn ? this.fireFeetBeam(input.aim, input.yaw, dt) : {};
    // Reading 5: the step that empties the ki still pushes; then the beam stops until a new press.
    if (this.kiNow.ki <= 0) this.beamOn = false;
    const broken = this.beamBroken ? { beamBrokenAt: this.sim.state.position } : {};
    return { ...blows, ...this.fireKi(ki.fired, input.aim), ...beam, ...broken };
  }

  /** Spec 007c v3 readings 5 and 6: whether the feet beam fires this step. */
  private decideBeam(input: CombatInput, free: boolean): boolean {
    const thrown = this.sim.throws !== this.throwsSeen;
    this.throwsSeen = this.sim.throws;
    this.beamBroken = this.beamOn && thrown; // v8 (N2 C): an Enemy landed first; the flash shows on Spirit Warrior
    const pressed = input.feetBeamPressed === true;
    this.beamOn = nextBeamOn(this.beamOn, { pressed, held: input.feetBeamHeld === true, free, ki: this.kiNow.ki, thrown });
    if (!this.beamOn) {
      this.beamTimers = new Map();
      this.bodyHits.endPress(); // spec 007c v6 reading 14: one body hit per Enemy per press
    }
    return this.beamOn;
  }

  /** Spec 007b reading 2: on the ground (or on top of something) and come to a stop. */
  private standingStill(): boolean {
    const { grounded, velocity } = this.sim.state;
    return grounded && Math.hypot(velocity.x, velocity.z) < KI_STILL_SPEED;
  }

  /** Spec 007b: the ki blast leaves the chest toward the aim; the wave hits at once along the same line. */
  private fireKi(fired: KiFired, aim: Aim): Partial<CombatEvents> {
    if (!fired.blast && !fired.wave) return {};
    const from = this.launchPoint();
    const direction = this.slashDirection(from, aim);
    let events: Partial<CombatEvents> = {};
    if (fired.blast) {
      this.kiBlastList = [...this.kiBlastList, launchKiBlast(this.nextKiBlastId++, from, direction)];
      events = { kiBlastFired: true };
    }
    if (fired.wave) {
      const beam = fireWave(from, direction, this.targets(), this.obstacleDistance());
      if (beam.hitId !== null) this.hitTarget(beam.hitId, WAVE_DAMAGE);
      events = { ...events, wave: { from, to: beam.end, hit: beam.hitId !== null } };
    }
    return events;
  }

  /**
   * Spec 007c v3 readings 2, 3 and 7: the push along the aim (lifted on the ground) for the next step, and the beam
   * from the feet the other way, up to its length or the Stage, hurting every Enemy it touches (no push, stun or ki).
   */
  private fireFeetBeam(aim: Aim, yaw: number, dt: number): Partial<CombatEvents> {
    const { position, grounded } = this.sim.state;
    // W10 and D1: an Enemy nearer the camera than Spirit Warrior's chest does not take the push's aim.
    const lifted = feetBeamDirection(this.slashDirection(this.launchPoint(), aim, true), grounded, cameraForward(yaw));
    const direction = pressedAgainstWall(lifted, grounded, (heading, max) => this.sim.freeDistance(position, heading, max));
    this.sim.thrust({ x: direction.x * FEET_BEAM_SPEED, y: direction.y * FEET_BEAM_SPEED, z: direction.z * FEET_BEAM_SPEED });
    const feet = { x: position.x, y: position.y - BODY_HEIGHT / 2, z: position.z };
    const back = { x: -direction.x, y: -direction.y, z: -direction.z };
    const length = this.sim.freeDistance(feet, back, FEET_BEAM_LENGTH);
    const { timers, hits } = stepBeamHits(this.beamTimers, beamTouches(feet, back, length, this.targets()), dt);
    this.beamTimers = timers;
    for (const id of hits) this.hitTarget(id, FEET_BEAM_DAMAGE);
    const blows = this.bodyHits.hit(position, direction, this.targets());
    for (const blow of blows) {
      this.hitTarget(blow.id, blow.damage);
      this.knockTarget(blow.id, blow.away, blow.distance);
    }
    const to = { x: feet.x + back.x * length, y: feet.y + back.y * length, z: feet.z + back.z * length };
    const shown = blows.length > 0 ? { bodyHitAt: blows[0].at } : {};
    return { feetBeam: { from: feet, to, hits: hits.length }, ...shown };
  }

  private obstacleDistance(): (from: Vec3, direction: Vec3, max: number) => number {
    return (from, direction, max) => this.sim.freeDistance(from, direction, max);
  }

  private flyKiBlasts(dt: number): Partial<CombatEvents> {
    if (this.kiBlastList.length === 0) return {};
    const targets = this.targets();
    const obstacle = this.obstacleDistance();
    let hitAt: Vec3 | null = null;
    let burstAt: Vec3 | null = null;
    const flying: KiBlastState[] = [];
    for (const blast of this.kiBlastList) {
      const result = stepKiBlast(blast, dt, targets, obstacle);
      if (result.hitId !== null) {
        this.hitTarget(result.hitId, KI_BLAST_DAMAGE);
        hitAt = result.hitAt;
      }
      if (result.burstAt) burstAt = result.burstAt;
      if (result.blast) flying.push(result.blast);
    }
    this.kiBlastList = flying;
    return { ...(hitAt ? { kiBlastHitAt: hitAt } : {}), ...(burstAt ? { kiBlastBurstAt: burstAt } : {}) };
  }

  /** One blow or knock-away: it hits every Enemy in the punch's reach; the knock-away also pushes each one away. */
  private spiritStrike(strike: SpiritStrike, yaw: number): Partial<CombatEvents> {
    const from = this.sim.state.position;
    const facing = cameraForward(yaw);
    // Spec 007a-2 reading 6: an Enemy still flying from blow 5's push is out of reach until it stands again.
    const ids = punchTargets(from, facing, this.targets()).filter((id) => !this.lastBlowPushed.includes(id));
    const pushed = ids.map((id) => ({ id, away: flatAwayFrom(from, this.targets().find((t) => t.id === id)?.position, facing) }));
    for (const id of ids) this.hitTarget(id, strike.damage);
    const push = pushOf(strike);
    if (push !== null) {
      for (const { id, away } of pushed) this.knockTarget(id, away, push);
      if (strike.kind === "blow") this.lastBlowPushed = [...this.lastBlowPushed, ...ids.filter((id) => this.isKnocked(id))];
    } else {
      for (const id of ids) this.stunTarget(id);
    }
    const punchHit = ids.length > 0;
    if (strike.kind === "blow") return { punched: true, punchHit, blow: strike.blow ?? 0 };
    return strike.finisher ? { punchHit, knockAway: true, finisher: true } : { punchHit, knockAway: true };
  }

  private knockTarget(id: number, direction: Vec2, distance: number): void {
    if (id === BRUTE_TARGET_ID && this.actor && !this.actor.defeated) this.actor.knock(direction, distance);
    if (id === NINJA_TARGET_ID) this.ninjaFight?.knock(direction, distance);
  }

  private isKnocked(id: number): boolean {
    if (id === BRUTE_TARGET_ID) return this.actor?.knocked === true;
    if (id === NINJA_TARGET_ID) return this.ninjaFight?.view?.knocked === true;
    return false;
  }

  /** Spec 007a-2 criterion 1: a landed blow stuns the Enemy. */
  private stunTarget(id: number, seconds = STUN_TIME): void {
    if (id === BRUTE_TARGET_ID && this.actor && !this.actor.defeated) this.actor.stun(seconds);
    if (id === NINJA_TARGET_ID) this.ninjaFight?.stun(seconds);
  }

  private launchPoint(): Vec3 {
    const p = this.sim.state.position;
    return { x: p.x, y: p.y + SLASH_LAUNCH_HEIGHT, z: p.z };
  }

  /** Toward what the crosshair is on (first obstacle or Enemy); `beyondFrom`: only Enemies past `from` (feet beam). */
  private slashDirection(from: Vec3, aim: Aim, beyondFrom = false): Vec3 {
    const wall = this.sim.freeDistance(aim.origin, aim.direction, AIM_MAX_DISTANCE);
    const near = beyondFrom ? distanceAlongAim(aim, from) : -Infinity;
    const hits = this.targets().map((t) => rayHitsTarget(aim.origin, aim.direction, AIM_MAX_DISTANCE, t, 0) ?? Infinity);
    const enemy = Math.min(...hits.filter((d) => d > near));
    return towardAimPoint(from, aim, Math.min(wall, enemy), MIN_AIM_LENGTH);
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
    this.spirit = initialSpiritMoves();
    this.kiNow = initialKi();
    this.kiBlastList = [];
    this.beamOn = false;
    this.beamTimers = new Map();
    this.bodyHits.reset();
    this.removeBrute();
    this.spawner = runOverRespawn(this.spawner);
    this.ninjaFight?.runOver();
  }
}
