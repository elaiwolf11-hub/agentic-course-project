/**
 * Spec 006 (night draft): every number of the Ninja, in one place. Fixed all game. The user tunes these after
 * playing; the night-run calls behind them are in docs/night-decisions.md.
 */
import { BODY_HEIGHT, CHARACTER_RADIUS, RUN_SPEED } from "../config";
import type { EnemyDefinition } from "./enemy";

export const NINJA_TUNING = {
  /** Assassination: the lunge's damage, speed (m/s), longest time (s), start range (m, flat) and cooldown (s). */
  assassinateDamage: 35,
  lungeSpeed: 25,
  lungeMaxTime: 0.6,
  lungeRange: 9,
  assassinateCooldown: 8,
  /** Reading 6: the small push of a lunge that touches (m/s along the ground, m/s up). */
  assassinatePushSpeed: 6,
  assassinatePushLift: 3,
  /** A lunge touches when the two bodies are this close or closer (metres between surfaces). */
  lungeTouchGap: 0.1,
  /** With the assassination ready and the Character this close (flat), it stalks instead of hiding. */
  stalkRange: 25,
  /** The stalk spot: this far behind the Character, on the camera's side (metres, flat). */
  stalkBehind: 8,
  /** Hiding spots are at least this far from the Character (metres, flat). */
  hideMinDistance: 10,
  /**
   * A waiting Ninja picks a new hiding spot once the Character is this far or closer to its spot (m, flat): "about
   * 10 m", a little under the pick distance, so a Character that only shifts a few centimetres does not make it
   * hop to the next spot (verify round 1: drift of about 0.5 m while waiting).
   */
  hideRepickDistance: 9.5,
  /** Shurikens: damage, speed (m/s), seconds between throws, range (m), and the touch radius (reading 2). */
  shurikenDamage: 8,
  shurikenSpeed: 25,
  throwEvery: 1,
  /** Seconds from being seen to the first throw. */
  firstThrowAfter: 0.4,
  shurikenRange: 40,
  shurikenRadius: 0.075,
  /** While throwing it keeps between these distances to the Character (m, flat). */
  throwMinDistance: 8,
  throwMaxDistance: 25,
  /**
   * 006c v1.2 item 1: with its line to the Character blocked it does not throw, but runs to a spot with a clear
   * line. Spots are tried at these flat distances from the Character (m, all within 8 to 25 m), in this many
   * directions, with this much room beyond its radius to every box, Pillar and platform (m, so it never hangs on
   * an edge there). Within this flat distance of the spot (m) it counts as there.
   */
  throwSpotDistances: [16.5, 12, 20, 9, 24],
  throwSpotDirections: 32,
  throwSpotClearance: 0.3,
  throwSpotArrive: 0.5,
  /**
   * The search for a throw spot tests many candidates, so its result (also "none found") is kept for this many
   * seconds before it searches again; sooner only when the kept spot leaves 8 to 25 m of the Character.
   */
  throwSpotSearchEvery: 0.25,
  /** Seconds in a row unseen before a throwing Ninja goes back to hiding or stalking. */
  backToHidingAfter: 2,
  /** Wall-run: faces no taller than this (m), climbed at the run speed. */
  wallRunMaxHeight: 12,
  /** Grapple: more than this to go (m, flat); a top within this reach (m); at least this much closer (m). */
  grappleMinDistance: 15,
  grappleReach: 30,
  grappleGain: 8,
  grappleSpeed: 30,
  grappleCooldown: 3,
  /** Gravity when it falls (m/s²), the same as the Character's. */
  gravity: 25,
} as const;

export const NINJA: EnemyDefinition = {
  kind: "Ninja",
  color: 0x16161c,
  maxHp: 60,
  speed: RUN_SPEED,
  height: BODY_HEIGHT,
  radius: CHARACTER_RADIUS,
  numbers: "fixed",
  attacks: [
    { name: "assassination", damage: NINJA_TUNING.assassinateDamage },
    { name: "shuriken", damage: NINJA_TUNING.shurikenDamage },
  ],
  movement: "Runs in straight lines, runs up box and Pillar faces, hooks far tops with a grappling hook, and lunges at the target.",
  personality: "Patience: never fights in the open if it can wait in shadow; strikes only unseen; when seen, keeps its distance and throws.",
  viewReaction: "Unseen, it stalks behind the camera and assassinates; seen first, it keeps 8 to 25 m and throws shurikens.",
  shadowReaction: "Hides in natural shadow (boxes, Pillars); in shadow the game never counts it as seen.",
};
