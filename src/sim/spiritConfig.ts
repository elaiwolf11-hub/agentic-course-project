/**
 * Spec 007a: Spirit Warrior's own numbers. All are Tuning (the user tunes them by playing).
 * The Test Character keeps the numbers in config.ts and combatConfig.ts.
 */

/** Peak height of each jump (ground jump and the double jump), in metres. The Test Character's: 2.5. */
export const SPIRIT_JUMP_HEIGHT = 4;

/** Blows in one combo chain. */
export const COMBO_BLOWS = 5;
/** Shortest time between two blows, in seconds. */
export const COMBO_BLOW_TIME = 0.25;
/** A pause in clicking this long (seconds since the last blow) resets the chain. */
export const COMBO_RESET_TIME = 0.8;
/** After the last blow of a chain, seconds before blow 1 can be thrown. */
export const COMBO_END_WAIT = 0.5;
/** Damage of blows 1 to COMBO_BLOWS - 1. */
export const COMBO_BLOW_DAMAGE = 8;
/** Damage of the last blow. */
export const COMBO_LAST_BLOW_DAMAGE = 16;

export const KNOCK_AWAY_DAMAGE = 12;
export const KNOCK_AWAY_COOLDOWN = 1;
/** How far a knock-away alone pushes an Enemy, in metres (Brute and Ninja alike). */
export const KNOCK_AWAY_DISTANCE = 6;
/** The knock-away that ends a combo: about twice as far and harder (the user's ruling, 2026-12-07). */
export const FINISHER_DAMAGE = 20;
export const FINISHER_DISTANCE = 12;

/** Spec 007a-2: how long a landed blow stuns an Enemy, in seconds; each blow restarts it. */
export const STUN_TIME = 0.5;
/** Spec 007a-2: how far blow 5 (the last blow) pushes an Enemy, in metres: just out of punch reach. */
export const LAST_BLOW_PUSH_DISTANCE = 2;
