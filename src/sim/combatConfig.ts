/** Spec 004: the test Character's combat and health numbers. The Brute's numbers live in enemies/bruteTuning.ts. */

export const CHARACTER_MAX_HP = 100;
export const CHARACTER_NAME = "Test Character";

/** Seconds after the last damage dealt or taken until the Character is Out of Combat. */
export const OUT_OF_COMBAT_DELAY = 15;
/** Healing per second while Out of Combat. */
export const REGEN_PER_SECOND = 5;
/** How fast the "recent damage" strip shrinks down to the health bar, in HP per second. */
export const RECENT_DAMAGE_SHRINK_PER_SECOND = 30;

export const PUNCH_DAMAGE = 10;
/**
 * Punch reach in metres, measured from the Character's centre to the Enemy's body surface.
 * Spec 004 says "about 1.5 m in front"; it does not say from where to where, so this is a reading:
 * an Enemy whose centre is 1.5 m away is hit, one whose centre is 2.5 m away is not.
 */
export const PUNCH_REACH = 1.5;
/** Half-angle of the cone in front of the Character that a punch covers, in radians (60 degrees). */
export const PUNCH_HALF_ANGLE = Math.PI / 3;
export const PUNCH_COOLDOWN = 0.35;

export const SLASH_DAMAGE = 15;
export const SLASH_RANGE = 20;
export const SLASH_COOLDOWN = 1.5;
/** Speed of the crescent in metres per second. */
export const SLASH_SPEED = 40;
/** Radius of the crescent when it is tested against Enemies, in metres. */
export const SLASH_RADIUS = 0.3;
/** Height above the Character's centre where the crescent starts (about the chest). */
export const SLASH_LAUNCH_HEIGHT = 0.4;

/** Seconds the "Run over" message shows before the Character respawns. */
export const RUN_OVER_SECONDS = 2;

/** Knockback from the Brute's landing shockwave: horizontal speed (m/s), upward speed (m/s) and duration (s). */
export const KNOCKBACK_SPEED = 12;
export const KNOCKBACK_LIFT = 5;
export const KNOCKBACK_DURATION = 0.3;
