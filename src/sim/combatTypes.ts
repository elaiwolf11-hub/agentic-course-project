/**
 * The combat's plain data: what the player did in a step (CombatInput) and what happened (CombatEvents).
 * Moved out of combat.ts so that file stays small; combat.ts re-exports all of it.
 */
import type { Vec3 } from "./attacks";
import type { MoveSet } from "./characters";
import type { BruteStateLabel } from "./enemies/bruteActor";
import type { FigureSpec } from "./figureSpec";
import type { Vec2 } from "./movement";
import type { CameraView } from "./sight";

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
  /** Spec 007a (present only when they happen): Spirit Warrior's strike that lands (1 to 4, spec 015a), knock-away, and finisher. */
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

/** A step in which nothing happened. */
export const NO_EVENTS: CombatEvents = {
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

/** Spec 007c v3: the feet beam, from the feet to where it ends, and how many Enemies it hurt this step. */
export interface FeetBeamEvent {
  readonly from: Vec3;
  readonly to: Vec3;
  readonly hits: number;
  /** Spec 007d: the unit direction Spirit Warrior flies this step (the flying pose lies along it). */
  readonly direction: Vec3;
}

/** Spec 007b: the energy wave's beam, from the hand to where it stopped. */
export interface WaveEvent {
  readonly from: Vec3;
  readonly to: Vec3;
  readonly hit: boolean;
}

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
  /** Spec 008a: the Character's figure, whose hand point launches leave from (default: the stickman). */
  readonly figure?: FigureSpec;
}
