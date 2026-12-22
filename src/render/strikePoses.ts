/**
 * Spec 015a: Spirit Warrior's four strikes as moments, posed by hand over the pose his moves gave him (LimbPoser, as in Flight).
 * The swing: he ducks low, springs up and swings his left round to the head. The liver punch: his left drops back and swings in
 * to the side of the body. The elbow: he spins round to his right and hits with the right elbow. The kick: that spin goes on, he
 * switches onto the left foot and the right one is pulled round into a high side kick.
 */
import type { StrikeName } from "../sim/spiritConfig";

type V = readonly [number, number, number];

/** One moment of a strike. Arms are in his chest's frame, legs in the frame `legs` says; + turns to his left. */
interface Key {
  /** Seconds since the strike started, at the motion's own pace; the game plays it faster (spiritConfig). */
  readonly t: number;
  /** Degrees his whole body turns from facing the Enemy. */
  readonly yaw: number;
  /** The way his legs face, in degrees too. */
  readonly legs: number;
  /** [bend forward, turn to his left, tip to his right] */
  readonly spine: V;
  readonly head: V;
  /** The way each upper arm and forearm points, left and right. */
  readonly lu: V;
  readonly lf: V;
  readonly ru: V;
  readonly rf: V;
  /** The way each thigh and shin points, left and right. */
  readonly lt: V;
  readonly ls: V;
  readonly rt: V;
  readonly rs: V;
  /** Degrees each heel lifts. */
  readonly heels: readonly [number, number];
  /** How he comes to this moment: "hit" speeds up into it, "ease" starts and ends softly, "out" slows down into it. */
  readonly way: "hit" | "ease" | "out";
  /** Criterion 11: his feet are set before the fist lands, so they do not slide under him as it does. */
  readonly feetFirst?: boolean;
}

/** Hands up, left foot ahead. The way every strike starts and ends. */
const GUARD: Omit<Key, "t"> = {
  yaw: -25, legs: -10, spine: [8, 0, 0], head: [6, 22, 0],
  lu: [0.18, -0.8, 0.5], lf: [-0.25, 0.8, 0.55], ru: [0.25, -0.9, 0.25], rf: [-0.35, 0.8, 0.5],
  lt: [0.12, -0.92, 0.4], ls: [0.1, -1, -0.12], rt: [0.28, -0.95, -0.12], rs: [0.2, -0.88, -0.45],
  heels: [0, 22], way: "ease",
};
const key = (t: number, change: Partial<Key>): Key => ({ ...GUARD, ...change, t });

const DUCK: Partial<Key> = {
  yaw: 18, legs: 0, spine: [42, 14, -6], head: [-26, -26, 0],
  lu: [0.35, -0.75, 0.5], lf: [-0.35, 0.75, 0.6], ru: [0.2, -0.75, 0.6], rf: [-0.4, 0.75, 0.5],
  lt: [0.2, -0.42, 0.9], ls: [0.1, -0.92, -0.38], rt: [0.35, -0.86, 0.3], rs: [0.2, -0.42, -0.9], heels: [0, 48],
};
const HOOK_LEGS: Partial<Key> = {
  legs: -12, lt: [0.16, -0.86, 0.5], ls: [0.1, -0.99, -0.16], rt: [0.24, -0.94, -0.3], rs: [0.18, -0.85, -0.52], heels: [14, 46],
};
/** Knees bent, to get in under the guard. */
const LOW: Partial<Key> = { lt: [0.2, -0.72, 0.68], ls: [0.1, -0.95, -0.3], rt: [0.3, -0.92, -0.12], rs: [0.2, -0.74, -0.65] };
/** Left fist before his chest, right arm bent down along his side. */
const KICK_ARMS: Partial<Key> = { lu: [0.3, -0.8, 0.45], lf: [-0.45, 0.6, 0.65], ru: [0.45, -0.8, -0.25], rf: [0.2, 0.15, 0.95] };
/** Side on to the Enemy, the foot at its head, his body leaning away. A little to the right, or his back hides the leg from the camera. */
const KICK_OUT: Partial<Key> = {
  ...KICK_ARMS, yaw: 60, legs: 60, spine: [2, -6, -68], head: [0, -40, 30],
  lt: [-0.1, -1, 0], ls: [-0.06, -1, -0.04], rt: [0.76, 0.68, 0.14], rs: [0.76, 0.68, 0.02], heels: [8, 0],
};
/** He has turned past his own feet: the left one still nearest the Enemy, the right one behind, the legs crossed. */
const WOUND: Partial<Key> = { lt: [-0.42, -0.84, -0.26], ls: [-0.4, -0.8, -0.5], rt: [-0.42, -0.72, 0.56], rs: [-0.44, -0.88, 0], heels: [16, 34] };
/** The elbow has gone through; his chest goes on turning. */
const ELBOW_THROUGH: Partial<Key> = {
  spine: [6, -50, 6], head: [0, -56, 0], ru: [0.92, 0.12, 0.38], rf: [-0.5, -0.05, 0.85], lu: [0.3, -0.85, 0.1], lf: [-0.3, 0.6, 0.75],
};
const MOTIONS: Readonly<Record<StrikeName, readonly Key[]>> = {
  swing: [
    key(0, {}),
    key(0.2, { yaw: -8, spine: [24, 4, 0], head: [-10, 6, 0], lt: [0.15, -0.7, 0.7], ls: [0.1, -0.96, -0.28], rt: [0.32, -0.92, 0.1], rs: [0.2, -0.7, -0.7], heels: [0, 34] }),
    key(0.42, DUCK),
    key(0.52, { ...DUCK, spine: [38, 20, -8] }),
    key(0.68, {
      ...HOOK_LEGS, yaw: 34, spine: [10, 26, -4], head: [-4, -46, 0],
      lu: [0.86, -0.22, -0.42], lf: [0.7, 0.05, 0.3], ru: [0.3, -0.82, 0.45], rf: [-0.35, 0.75, 0.6],
    }),
    key(0.77, {
      ...HOOK_LEGS, yaw: -42, spine: [6, -24, 4], head: [2, 52, 0], way: "hit",
      lu: [0.9, 0.08, 0.42], lf: [0.45, 0.1, 0.9], ru: [0.35, -0.9, 0.1], rf: [-0.3, 0.85, 0.45],
    }),
    key(0.86, {
      ...HOOK_LEGS, yaw: -62, spine: [10, -32, 6], head: [2, 66, 0], way: "out",
      lu: [0.8, 0.02, 0.6], lf: [0.05, 0.05, 1], ru: [0.35, -0.9, 0.1], rf: [-0.3, 0.85, 0.45],
    }),
    key(1.25, {}),
  ],
  liver: [
    key(0, {}),
    key(0.13, {
      yaw: 22, legs: -6, spine: [16, 20, -12], head: [-2, -34, 6],
      lu: [0.5, -0.82, -0.35], lf: [0.35, -0.35, 0.85], ru: [0.25, -0.85, 0.35], rf: [-0.35, 0.85, 0.45],
      lt: [0.18, -0.78, 0.62], ls: [0.1, -0.95, -0.3], rt: [0.28, -0.93, -0.02], rs: [0.2, -0.78, -0.6], heels: [0, 30],
    }),
    key(0.25, {
      ...HOOK_LEGS, ...LOW, yaw: -36, spine: [18, -26, -10], head: [-4, 50, 4], way: "hit", feetFirst: true,
      lu: [0.72, -0.58, 0.45], lf: [0.45, -0.02, 0.9], ru: [0.3, -0.9, 0.15], rf: [-0.35, 0.85, 0.45],
    }),
    key(0.33, {
      ...HOOK_LEGS, ...LOW, yaw: -52, spine: [18, -30, -8], head: [2, 60, 0], way: "out",
      lu: [0.66, -0.5, 0.6], lf: [0.15, 0.02, 1], ru: [0.3, -0.9, 0.15], rf: [-0.35, 0.85, 0.45],
    }),
    key(0.75, {}),
  ],
  elbow: [
    // His feet stay where they are while he spins, so at the hit his legs are wound up, the right foot still behind him.
    key(0, { yaw: -40, legs: -20 }),
    key(0.16, {
      yaw: -95, legs: -85, spine: [10, -18, 0], head: [2, 50, 0],
      ru: [0.5, -0.6, 0.55], rf: [-0.6, 0.3, 0.7], lt: [0.45, -0.85, 0.2], ls: [0.3, -0.92, -0.25], rt: [0.42, -0.82, 0.3], rs: [0.3, -0.8, -0.5], heels: [24, 36],
    }),
    key(0.34, {
      yaw: -178, legs: -178, spine: [8, -32, 0], head: [0, -40, 0],
      ru: [0.75, -0.2, 0.6], rf: [-0.75, 0.15, 0.6], lt: [0.08, -0.88, -0.38], ls: [0.05, -0.76, -0.68], rt: [0.1, -0.7, 0.72], rs: [0.05, -0.98, 0.02], heels: [34, 14],
    }),
    key(0.5, {
      ...WOUND, yaw: -225, legs: -225, spine: [4, -55, 8], head: [0, -62, 0], way: "hit",
      ru: [0.96, 0.28, 0.12], rf: [-0.72, -0.05, 0.7], lu: [0.3, -0.85, 0.1], lf: [-0.3, 0.6, 0.75],
    }),
    key(0.6, { ...WOUND, ...ELBOW_THROUGH, yaw: -244, legs: -244, way: "out" }),
    key(0.9, { ...WOUND, ...ELBOW_THROUGH, yaw: -250, legs: -250 }),
    key(1.3, { yaw: -385, legs: -370 }),
  ],
  kick: [
    // One spin with the elbow, always to his right: the switch onto the left foot, then the spin pulls the right leg round.
    key(0, { ...WOUND, ...ELBOW_THROUGH, yaw: 112, legs: 112 }),
    key(0.12, {
      yaw: 98, legs: 98, spine: [8, -34, 0], head: [0, -56, 4],
      lu: [0.3, -0.8, 0.4], lf: [-0.45, 0.55, 0.7], ru: [0.96, 0.02, 0.12], rf: [0.85, 0, 0.45],
      lt: [-0.16, -0.95, 0.2], ls: [-0.1, -0.94, -0.3], rt: [-0.36, -0.76, 0.56], rs: [-0.4, -0.72, -0.5], heels: [18, 46],
    }),
    key(0.22, {
      yaw: 82, legs: 82, spine: [8, -16, -14], head: [0, -54, 6],
      lu: [0.3, -0.8, 0.45], lf: [-0.45, 0.6, 0.65], ru: [0.75, -0.5, 0.1], rf: [0.4, -0.1, 0.9],
      lt: [-0.08, -0.98, 0.1], ls: [-0.04, -0.98, -0.18], rt: [0.02, -0.12, 1], rs: [-0.05, -0.85, -0.5], heels: [14, 20],
    }),
    key(0.32, {
      ...KICK_ARMS, yaw: 66, legs: 66, spine: [6, -4, -34], head: [0, -46, 12],
      lt: [-0.04, -1, 0.06], ls: [0, -1, -0.12], rt: [0.42, 0.22, 0.88], rs: [0.62, -0.2, -0.75], heels: [10, 0],
    }),
    key(0.42, { ...KICK_OUT, way: "hit" }),
    key(0.56, { ...KICK_OUT, yaw: 56, legs: 56, spine: [2, -8, -70], way: "out" }),
    key(0.74, {
      ...KICK_ARMS, yaw: 48, legs: 48, spine: [8, 0, -18], head: [0, -36, 8],
      lt: [0, -0.99, 0.12], ls: [0.02, -0.98, -0.16], rt: [0.4, -0.1, 0.9], rs: [0.35, -0.8, -0.5], heels: [6, 6],
    }),
    key(1.06, {}),
  ],
};

const VECTORS = ["spine", "head", "lu", "lf", "ru", "rf", "lt", "ls", "rt", "rs"] as const;

/** Where his legs begin in a flat moment: after yaw, legs and the six vectors of his trunk and arms. */
const LEGS_AT = 2 + 6 * 3;

/** A moment as one flat list of numbers, so two moments mix number by number. */
export type Moment = readonly number[];
const flat = (k: Key): Moment => [k.yaw, k.legs, ...VECTORS.flatMap((v) => [...k[v]]), ...k.heels];

/** The parts of a moment again. `upper` is his trunk and arms, in the order of a body shape (flightPoses). */
export function partsOf(moment: Moment) {
  const vector = (i: number): readonly number[] => moment.slice(LEGS_AT + i * 3, LEGS_AT + i * 3 + 3);
  return {
    yaw: moment[0],
    legs: moment[1],
    upper: moment.slice(2, LEGS_AT),
    left: { thigh: vector(0), shin: vector(1), heel: moment[LEGS_AT + 12] },
    right: { thigh: vector(2), shin: vector(3), heel: moment[LEGS_AT + 13] },
  };
}

export const GUARD_MOMENT = flat(key(0, {}));
export const GUARD_YAW = GUARD.yaw;

export const EASE = (x: number): number => x * x * (3 - 2 * x);
const WAYS: Record<Key["way"], (x: number) => number> = { ease: EASE, hit: (x) => x * x * (2 - x), out: (x) => 1 - (1 - x) * (1 - x) };

export const mixMoments = (a: Moment, b: Moment, share: number): Moment => a.map((v, i) => v + (b[i] - v) * share);

/** The moment with the feet of another one: its legs, their way and its heels. */
const onFeetOf = (moment: Moment, feet: Moment): Moment => moment.map((v, i) => (i === 1 || i >= LEGS_AT ? feet[i] : v));
/** Slows down into the end so early that he stands still for the last third. */
const FEET_FIRST = (x: number): number => 1 - (1 - Math.min(1, x * 1.5)) ** 3;

/** How long a strike's motion is, in its own seconds: it ends back in his guard. */
export function motionSeconds(name: StrikeName): number {
  return MOTIONS[name].at(-1)!.t;
}

/** The moment `t` seconds into a strike's motion. */
export function momentOf(name: StrikeName, t: number): Moment {
  const keys = MOTIONS[name];
  const at = keys.findIndex((k) => k.t > t);
  if (at < 0) return flat(keys[keys.length - 1]);
  if (at === 0) return flat(keys[0]);
  const [from, to] = [keys[at - 1], keys[at]];
  const x = (t - from.t) / (to.t - from.t);
  const mixed = mixMoments(flat(from), flat(to), WAYS[to.way](x));
  return to.feetFirst ? onFeetOf(mixed, mixMoments(flat(from), flat(to), FEET_FIRST(x))) : mixed;
}
