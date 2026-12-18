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
 * Spec 007c v3: the feet beam (Ctrl + Space, held). All Tuning.
 */

/** Spec 007d v2 (V1 A): the push builds speed while held, evenly from the press speed to the top speed (m/s). */
export const FEET_BEAM_START_SPEED = 10;
export const FEET_BEAM_TOP_SPEED = 30;
/** Seconds held to go from the press speed to the top speed. */
export const FEET_BEAM_RAMP_TIME = 1.5;
/** Ki per second while the beam fires (about 4 s from full ki). */
export const FEET_BEAM_DRAIN = 25;
/** The beam starts only with at least this much ki (F3 shows ki above 0), not on the passive trickle after 0. */
export const FEET_BEAM_START_KI = 1;
/** On the ground a push aims at least this many degrees above flat, so it always leaves the ground. */
export const FEET_BEAM_MIN_LIFT_DEGREES = 15;
/** The beam's length from the feet, in metres. */
export const FEET_BEAM_LENGTH = 8;
/** The beam's radius, in metres: as the energy wave. */
export const FEET_BEAM_RADIUS = 0.4;
/** Damage to each Enemy the beam touches, at once and then every interval while it stays touched. */
export const FEET_BEAM_DAMAGE = 4;
export const FEET_BEAM_HIT_INTERVAL = 0.2;

/*
 * Spec 007c v6 behaviour 5 (the user's rulings R1 A, R2 A): the body hit during the feet beam. All Tuning.
 */
/** HP an Enemy loses to a body hit at the reference speed; spec 007d v2 scales it with the speed at the hit. */
export const BODY_HIT_DAMAGE = 25;
/** How far a square body hit at the reference speed throws an Enemy, in metres (to where it stops). */
export const BODY_HIT_DISTANCE = 14;
/** Spec 007d v2 (reading 8): the speed (m/s) at which the body hit takes BODY_HIT_DAMAGE and throws BODY_HIT_DISTANCE. */
export const BODY_HIT_REFERENCE_SPEED = 20;
/**
 * Spec 007d reading 3 (builder's Tuning value): extra upward speed (m/s) a square hit straight up at the reference
 * speed gives the Enemy on top of the usual hop; an angled hit gives its upward share, a downward one takes it away.
 */
export const BODY_HIT_UP_THROW = 12;
/** Seconds the Enemy stays stunned once it lands from the throw. */
export const BODY_HIT_STUN = 0.5;
/** Spec 007c v8 (N2 C): the white flash where a clash landed (a body hit, or an Enemy's hit that ends the beam). */
export const CLASH_FLASH_RADIUS = 0.8;
export const CLASH_FLASH_SHOW_TIME = 0.25;
/** The bodies meet when their gap is at most this, in metres. */
export const BODY_HIT_REACH = 0.3;

/** Spec 007c v3 reading 12: the ki blast burst at a wall or the ground grows to this radius (m). Tuning. */
export const KI_BURST_RADIUS = 1;
/** Spec 007c v3 reading 12: how long the burst shows before it is gone (s). Tuning. */
export const KI_BURST_SHOW_TIME = 0.3;

/*
 * Spec 011 (the user, 2026-12-18): each move reads its numbers from one read-only stats record through getMoveStats(moveId),
 * "so buffs stack cleanly later". The numbers that belong to no move are Spirit Warrior's own (spec 011 reading 8).
 */

/** The moves the player knows. */
export const MOVE_IDS = ["blow", "knockAway", "finisher", "kiBlast", "wave", "feetBeam", "bodyHit"] as const;
export type MoveId = (typeof MOVE_IDS)[number];

/** Deeply read-only: the type system refuses a change, and the frozen object throws at run time. */
function frozen<T extends object>(record: T): Readonly<T> {
  return Object.freeze(record);
}

const MOVE_STATS = frozen({
  blow: frozen({
    blows: COMBO_BLOWS,
    blowTime: COMBO_BLOW_TIME,
    resetTime: COMBO_RESET_TIME,
    endWait: COMBO_END_WAIT,
    damage: COMBO_BLOW_DAMAGE,
    lastBlowDamage: COMBO_LAST_BLOW_DAMAGE,
    stunTime: STUN_TIME,
    lastBlowPush: LAST_BLOW_PUSH_DISTANCE,
  }),
  knockAway: frozen({ damage: KNOCK_AWAY_DAMAGE, cooldown: KNOCK_AWAY_COOLDOWN, distance: KNOCK_AWAY_DISTANCE }),
  finisher: frozen({ damage: FINISHER_DAMAGE, distance: FINISHER_DISTANCE }),
  kiBlast: frozen({
    cost: KI_BLAST_COST,
    damage: KI_BLAST_DAMAGE,
    speed: KI_BLAST_SPEED,
    cooldown: KI_BLAST_COOLDOWN,
    range: KI_BLAST_RANGE,
    radius: KI_BLAST_RADIUS,
  }),
  wave: frozen({ cost: WAVE_COST, damage: WAVE_DAMAGE, range: WAVE_RANGE, cooldown: WAVE_COOLDOWN, radius: WAVE_RADIUS, showTime: WAVE_SHOW_TIME }),
  feetBeam: frozen({
    startSpeed: FEET_BEAM_START_SPEED,
    topSpeed: FEET_BEAM_TOP_SPEED,
    rampTime: FEET_BEAM_RAMP_TIME,
    drain: FEET_BEAM_DRAIN,
    startKi: FEET_BEAM_START_KI,
    minLiftDegrees: FEET_BEAM_MIN_LIFT_DEGREES,
    length: FEET_BEAM_LENGTH,
    radius: FEET_BEAM_RADIUS,
    damage: FEET_BEAM_DAMAGE,
    hitInterval: FEET_BEAM_HIT_INTERVAL,
  }),
  bodyHit: frozen({
    damage: BODY_HIT_DAMAGE,
    distance: BODY_HIT_DISTANCE,
    referenceSpeed: BODY_HIT_REFERENCE_SPEED,
    upThrow: BODY_HIT_UP_THROW,
    stun: BODY_HIT_STUN,
    reach: BODY_HIT_REACH,
  }),
});

export type MoveStats = typeof MOVE_STATS;

/** A move's numbers. The one way to read them, so a later buff can be applied in one place. */
export function getMoveStats<Id extends MoveId>(moveId: Id): MoveStats[Id] {
  return MOVE_STATS[moveId];
}

const SPIRIT_STATS = frozen({
  runMultiplier: SPIRIT_RUN_MULTIPLIER,
  jumpHeight: SPIRIT_JUMP_HEIGHT,
  kiMax: KI_MAX,
  kiChargeRate: KI_CHARGE_RATE,
  kiPerMeleeHit: KI_PER_MELEE_HIT,
  kiPassiveRate: KI_PASSIVE_RATE,
  kiStillSpeed: KI_STILL_SPEED,
  clashFlashRadius: CLASH_FLASH_RADIUS,
  clashFlashShowTime: CLASH_FLASH_SHOW_TIME,
  kiBurstRadius: KI_BURST_RADIUS,
  kiBurstShowTime: KI_BURST_SHOW_TIME,
});

/** Spirit Warrior's own numbers, which belong to no move: his run and jump, his ki bar, and how the flashes show. */
export function getSpiritStats(): typeof SPIRIT_STATS {
  return SPIRIT_STATS;
}
