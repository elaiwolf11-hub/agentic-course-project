/**
 * Spirit Warrior's own numbers (spec 007a to 007d and 015a). All are Tuning: the user tunes them by playing.
 * The Test Character keeps the numbers in config.ts and combatConfig.ts.
 *
 * Spec 011 (the user, 2026-12-18): each move reads its numbers from one read-only stats record through getMoveStats(moveId),
 * "so buffs stack cleanly later". The numbers that belong to no move are Spirit Warrior's own, read through getSpiritStats()
 * (spec 011 reading 8). Nothing else is exported, so there is no other way to read them.
 */

/** Spec 015a: the strikes of the combo, in their order. */
export const STRIKES = ["swing", "liver", "elbow", "kick"] as const;
export type StrikeName = (typeof STRIKES)[number];

/** The moves the player knows, and `combo` for what the strikes share. */
export const MOVE_IDS = ["combo", ...STRIKES, "knockAway", "finisher", "kiBlast", "wave", "feetBeam", "bodyHit"] as const;
export type MoveId = (typeof MOVE_IDS)[number];

/** Read-only: the type system refuses a change, and the frozen object throws at run time. */
function frozen<T extends object>(record: T): Readonly<T> {
  return Object.freeze(record);
}

const MOVE_STATS = frozen({
  /** Spec 015a: what the four strikes of the combo share. */
  combo: frozen({
    /** Seconds without a click, once he is back in his guard, that end the combo. */
    pause: 0.5,
    /** Spec 007a-2: how long strikes 1 to 3 stun an Enemy, in seconds from the landing; each one restarts it. */
    stunTime: 0.9,
  }),
  /**
   * The four strikes. Seconds after a strike starts: it `lands`, the `next` one can start, he is back in his `guard`; between
   * `stepFrom` and `stepTo` he steps into it. The punches run at 2 times the pace of the motion, the elbow and the kick at
   * 1.6 times (the user's pick by feel); the swing's long duck makes it run faster again.
   */
  swing: frozen({ lands: 0.275, next: 0.332, guard: 0.446, stepFrom: 0.214, stepTo: 0.25, damage: 14 }),
  liver: frozen({ lands: 0.125, next: 0.2, guard: 0.375, stepFrom: 0.07, stepTo: 0.09, damage: 14 }),
  elbow: frozen({ lands: 0.3125, next: 0.3875, guard: 0.8125, stepFrom: 0.0625, stepTo: 0.1, damage: 14 }),
  /** The kick ends the combo and throws the Enemy `distance` metres. */
  kick: frozen({ lands: 0.2625, next: 0.5625, guard: 0.6625, stepFrom: 0.0625, stepTo: 0.1, damage: 24, distance: 12 }),
  knockAway: frozen({
    damage: 12,
    cooldown: 1,
    /** How far a knock-away alone pushes an Enemy, in metres (Brute and Ninja alike). */
    distance: 6,
  }),
  /** The knock-away that ends a combo: about twice as far and harder (the user's ruling, 2026-12-07). */
  finisher: frozen({ damage: 20, distance: 12 }),
  /** Spec 007b: the ki blast. */
  kiBlast: frozen({
    cost: 0,
    damage: 6,
    speed: 30,
    cooldown: 0.35,
    /** Metres a ki blast flies before it fades. */
    range: 40,
    /** The ball's radius, in metres: it hits an Enemy body it passes this close to. */
    radius: 0.25,
  }),
  /** Spec 007b: the energy wave. */
  wave: frozen({
    cost: 33,
    damage: 40,
    range: 60,
    cooldown: 0.6,
    /** The beam's radius, in metres. */
    radius: 0.4,
    /** Seconds the beam stays drawn. */
    showTime: 0.4,
  }),
  /** Spec 007c v3: the feet beam (Ctrl + Space, held). */
  feetBeam: frozen({
    /** Spec 007d v2 (V1 A): the push builds speed while held, evenly from the press speed to the top speed (m/s). */
    startSpeed: 10,
    topSpeed: 30,
    /** Seconds held to go from the press speed to the top speed. */
    rampTime: 1.5,
    /** Ki per second while the beam fires (about 4 s from full ki). */
    drain: 25,
    /** The beam starts only with at least this much ki (F3 shows ki above 0), not on the passive trickle after 0. */
    startKi: 1,
    /** On the ground a push aims at least this many degrees above flat, so it always leaves the ground. */
    minLiftDegrees: 15,
    /** The beam's length from the feet, in metres. */
    length: 8,
    /** The beam's radius, in metres: as the energy wave. */
    radius: 0.4,
    /** Damage to each Enemy the beam touches, at once and then every interval while it stays touched. */
    damage: 4,
    hitInterval: 0.2,
  }),
  /** Spec 007c v6 behaviour 5 (the user's rulings R1 A, R2 A): the body hit during the feet beam. */
  bodyHit: frozen({
    /** HP an Enemy loses to a body hit at the reference speed; spec 007d v2 scales it with the speed at the hit. */
    damage: 25,
    /** How far a square body hit at the reference speed throws an Enemy, in metres (to where it stops). */
    distance: 14,
    /** Spec 007d v2 (reading 8): the speed (m/s) at which the body hit takes `damage` and throws `distance`. */
    referenceSpeed: 20,
    /**
     * Spec 007d reading 3 (builder's Tuning value): extra upward speed (m/s) a square hit straight up at the reference
     * speed gives the Enemy on top of the usual hop; an angled hit gives its upward share, a downward one takes it away.
     */
    upThrow: 12,
    /** Seconds the Enemy stays stunned once it lands from the throw. */
    stun: 0.5,
    /** The bodies meet when their gap is at most this, in metres. */
    reach: 0.3,
  }),
});

export type MoveStats = typeof MOVE_STATS;

/** A move's numbers. The one way to read them, so a later buff can be applied in one place. */
export function getMoveStats<Id extends MoveId>(moveId: Id): MoveStats[Id] {
  return MOVE_STATS[moveId];
}

const SPIRIT_STATS = frozen({
  /** Spec 007c: his run speed as a multiple of the regular run (the Test Character's). His dash scales with it. */
  runMultiplier: 1.4,
  /** Peak height of each jump (ground jump and the double jump), in metres. The Test Character's: 2.5. */
  jumpHeight: 4,
  /** Spec 007b: the ki bar's maximum; a Run starts full. */
  kiMax: 100,
  /** Ki per second while charging (C held, standing still on the ground). */
  kiChargeRate: 35,
  /** Ki per strike or knock-away that hits at least one Enemy. */
  kiPerMeleeHit: 5,
  /** Ki per second that comes back by itself. */
  kiPassiveRate: 2,
  /** Below this flat speed (m/s) on the ground he counts as standing still for the charge. */
  kiStillSpeed: 0.3,
  /** Spec 007c v8 (N2 C): the white flash where a clash landed (a body hit, or an Enemy's hit that ends the beam). */
  clashFlashRadius: 0.8,
  clashFlashShowTime: 0.25,
  /** Spec 007c v3 reading 12: the ki blast burst at a wall or the ground grows to this radius (m) ... */
  kiBurstRadius: 1,
  /** ... and shows this long before it is gone (s). */
  kiBurstShowTime: 0.3,
});

/** Spirit Warrior's own numbers, which belong to no move: his run and jump, his ki bar, and how the flashes show. */
export function getSpiritStats(): typeof SPIRIT_STATS {
  return SPIRIT_STATS;
}
