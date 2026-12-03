/**
 * Spec 004: every number of the Brute, in one place. The Brute's numbers are fixed all game: it is the
 * player's measuring stick of growth. Tuned so the test Character is about even with it or a bit weaker;
 * the user tunes these after playing.
 */
import { BODY_HEIGHT, CHARACTER_RADIUS, RUN_SPEED } from "../config";
import type { EnemyDefinition } from "./enemy";

const SIZE = 1.6;

export const BRUTE_TUNING = {
  strikeDamage: 25,
  /** Seconds the wind-up is visible before the strike lands. */
  windUp: 0.6,
  /** Seconds after a strike before the next wind-up can start. */
  strikeRecover: 1.5,
  /**
   * How close the Character must be for a strike, in metres between the two bodies' surfaces.
   * Spec 004 does not give a number; this is a reading. Kept inside the punch reach, so a Brute in strike
   * reach can always be punched back.
   */
  strikeReach: 0.8,
  /** Peak of its jump in metres (higher than the Character's 2.5 m single jump). */
  jumpHeight: 4,
  /** Its own gravity in m/s², higher than the Character's, so the jump goes up fast and comes down fast. */
  jumpGravity: 60,
  shockwaveDamage: 10,
  /** Metres from the Brute's centre that the landing shockwave reaches. */
  shockwaveRadius: 3,
  /** Metres within which the camera shakes when it lands. */
  cameraShakeRadius: 8,
  /** Seconds it keeps trying to reach the Character before it gives up and leaves. */
  giveUpAfter: 4,
  /** Spec 005: a strike that hits throws the Character about 8 m (m/s along the ground, m/s up). */
  punchKnockbackSpeed: 18,
  punchKnockbackLift: 8,
  /** Spec 005 v1.2: the reach-up punch (Character on its head) throws harder, about 12 m (m/s along the ground). */
  reachUpKnockbackSpeed: 25,
  /** Spec 005 item 11: seconds a Character stands on its head before it notices and winds up the reach-up punch. */
  headNotice: 1,
  /** Spec 005: the leap, its long-range attack and its way to close distance. */
  leap: {
    /** Flat distance window to the Character, in metres. */
    minRange: 5,
    maxRange: 15,
    /** Seconds from one take-off to the next. */
    cooldown: 8,
    /** Metres above take-off that the arc peaks at (the flown arc is a little higher, under 5 m). */
    peak: 4.3,
    /** Seconds of visible crouch before take-off. */
    crouch: 0.3,
    /** Spec 005 item 9: how long a leap that comes down on the Character holds it, in seconds. */
    pin: 0.2,
    /** It does not leap to a spot more than this many metres above its feet. */
    maxRise: 4,
  },
} as const;

export const BRUTE: EnemyDefinition = {
  kind: "Brute",
  color: 0x6a4c93,
  maxHp: 300,
  speed: 0.8 * RUN_SPEED,
  height: SIZE * BODY_HEIGHT,
  radius: SIZE * CHARACTER_RADIUS,
  numbers: "fixed",
  attacks: [
    { name: "strike", damage: BRUTE_TUNING.strikeDamage },
    { name: "landing shockwave", damage: BRUTE_TUNING.shockwaveDamage },
  ],
  movement: "Walks straight at the Character and jumps straight up at whatever blocks it; never takes a detour.",
  personality: "Pride: always head-on and in view, never flanks; if it cannot reach the Character, it leaves.",
};
