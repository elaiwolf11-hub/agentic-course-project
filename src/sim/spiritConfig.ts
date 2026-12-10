/**
 * Spec 007a: Spirit Warrior's own numbers. All are Tuning (the user tunes them by playing).
 * The Test Character keeps the numbers in config.ts and combatConfig.ts.
 */

/** Spec 007c: Spirit Warrior's run speed as a multiple of the regular run (the Test Character's). Its dash scales with it. */
export const SPIRIT_RUN_MULTIPLIER = 1.4;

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

/*
 * Spec 007b (DRAFT, one-time exception): ki, the ki blast and the energy wave. All Tuning.
 */

/** The ki bar's maximum; a Run starts full. */
export const KI_MAX = 100;
/** Ki per second while charging (C held, standing still on the ground). */
export const KI_CHARGE_RATE = 35;
/** Ki per combo blow or knock-away that hits at least one Enemy. */
export const KI_PER_MELEE_HIT = 5;
/** Ki per second that comes back by itself. */
export const KI_PASSIVE_RATE = 2;
/** Below this flat speed (m/s) on the ground the Character counts as standing still for the charge. */
export const KI_STILL_SPEED = 0.3;

export const KI_BLAST_COST = 0;
export const KI_BLAST_DAMAGE = 6;
export const KI_BLAST_SPEED = 30;
export const KI_BLAST_COOLDOWN = 0.35;
/** Metres a ki blast flies before it fades. */
export const KI_BLAST_RANGE = 40;
/** The ball's radius, in metres: it hits an Enemy body it passes this close to. */
export const KI_BLAST_RADIUS = 0.25;

export const WAVE_COST = 33;
export const WAVE_DAMAGE = 40;
export const WAVE_RANGE = 60;
export const WAVE_COOLDOWN = 0.6;
/** The beam's radius, in metres. */
export const WAVE_RADIUS = 0.4;
/** Seconds the beam stays drawn. */
export const WAVE_SHOW_TIME = 0.4;

/*
 * Spec 007c: the feet blast (Ctrl + Space). All Tuning.
 */

/** Ki per feet blast: less than the wave's. */
export const FEET_BLAST_COST = 20;
/** Launch speed toward the aim, in m/s. */
export const FEET_BLAST_SPEED = 22;
/** Seconds after the blast in which the move keys, Space and Shift do not steer. */
export const FEET_BLAST_LAUNCH_TIME = 0.3;
export const FEET_BLAST_COOLDOWN = 0.8;
/** On the ground a launch aims at least this many degrees above flat, so it always leaves the ground. */
export const FEET_BLAST_MIN_LIFT_DEGREES = 15;
/** Seconds the flash under the feet stays drawn. */
export const FEET_FLASH_SHOW_TIME = 0.25;
/** Damage the flash deals to each Enemy body within its reach (the user's ruling, 2026-12-10). */
export const FEET_FLASH_DAMAGE = 8;
/** Metres from the feet to an Enemy body's surface that the flash reaches. */
export const FEET_FLASH_REACH = 1.5;

/** Spec 007c v3 reading 12: the ki blast burst at a wall or the ground grows to this radius (m). Tuning. */
export const KI_BURST_RADIUS = 1;
/** Spec 007c v3 reading 12: how long the burst shows before it is gone (s). Tuning. */
export const KI_BURST_SHOW_TIME = 0.3;
