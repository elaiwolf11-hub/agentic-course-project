/**
 * Spec 014 behaviour 2: what makes his Flight alive. From how he moves now it works out how his whole body lies
 * (flightAttitude) and which shape his limbs head for (flightPoses). Every limb chases its goal on a spring, so it trails
 * behind the body, swings past and settles, and slow waves run through him all the time.
 */
import * as THREE from "three";
import { FlightAttitude, type Attitude, type Ways } from "./flightAttitude";
import { AT, flat, mirrored, SHAPE_NAMES, SHAPE_SIZE, SHAPES, type ShapeName } from "./flightPoses";
import { FlightSenses, rampUp, type FlightNow } from "./flightSenses";
import type { LimbPoser } from "./limbPoser";
import { Spring } from "./spring";

/** Change how his limbs move here (all Tuning). Speeds in m/s, times in seconds. */
const FEEL = {
  /** Level speed at which the flying shapes start to show, and show fully. */
  travel: [0.8, 4.5],
  /** Speed up or down, with no level speed, at which the rising or sinking shape starts to show, and shows fully. */
  climb: [0.6, 5],
  /** The share of his speed that goes up or down, at which the climbing or diving shape starts to show, and shows most. */
  steep: [0.25, 0.75],
  mostSteep: 0.85,
  /** How much his limbs and trunk keep moving, in regular and in fast Flight. */
  loose: { slow: 1.4, fast: 0.55 },
  /** Fast Flight throws his arms out; he pulls them in between these seconds of it. */
  burst: [0.48, 1.28],
  /** Seconds to pass between his idle moves and Flight's shapes. */
  into: 0.22,
  out: 0.45,
  /** Seconds for all of Flight's looks to come and to go: F, or a feet beam that flies him. */
  start: 0.25,
  end: 0.15,
} as const;

const FULL_TURN = Math.PI * 2;
const { clamp, lerp: mix, radToDeg, smootherstep } = THREE.MathUtils;
const FLAT = Object.fromEntries(SHAPE_NAMES.map((name) => [name, flat(SHAPES[name])])) as Record<ShapeName, readonly number[]>;
const FLAT_RIGHT_SIDE_UP = { ...FLAT, easy: flat(mirrored(SHAPES.easy)) };

/** How quickly each number of a shape follows: the trunk leads, then upper arms and thighs, then forearms and shins. */
const FOLLOW: readonly number[] = Array.from({ length: SHAPE_SIZE }, (_, i) => {
  if (i < AT.leftArm) return 2.6;
  if (i < AT.leftLeg) return (i - AT.leftArm) % 6 < 3 ? 2.1 : 1.6;
  const part = (i - AT.leftLeg) % 7;
  if (part < 3) return 1.9;
  return part < 6 ? 1.45 : 1.8;
});
const SWING_PAST = 0.62;

/** A slow wave: `share` of the beat of his Flight. A later `shift` reaches further down his limbs. */
type Beat = (share: number, shift: number) => number;
/** How much to add to which numbers of a shape. */
type Push = readonly (readonly [number, number])[];

export class FlightMotion {
  private readonly senses = new FlightSenses();
  private readonly body = new FlightAttitude();
  private readonly shape = FLAT.rise.map((n) => new Spring(n));
  private time = 0;
  /** 0 to 1: how much of Flight shows at all, and how much of its shapes (the rest is his idle moves). */
  private on = 0;
  private share = 0;

  constructor(private readonly limbs: LimbPoser) {}

  /** `now` is null when he is not in Flight, or a move lays him its own way (the feet beam, a pin). */
  advance(now: FlightNow | null, dt: number): Attitude {
    this.on = clamp(this.on + (now ? dt / FEEL.start : -dt / FEEL.end), 0, 1);
    if (!now) this.leave();
    else if (dt > 0) this.fly(now, dt);
    return this.body.at(smootherstep(this.on, 0, 1));
  }

  /** Puts the shape on his bones. Call after his moves posed them. */
  pose(): void {
    this.limbs.pose(this.shape.map((s) => s.at), smootherstep(this.share * this.on, 0, 1));
  }

  /** Call before his moves play: they go on from their own pose, not from Flight's. */
  letGo(): void {
    this.limbs.letGo();
  }

  private leave(): void {
    this.senses.forget();
    if (this.on > 0) return;
    this.share = 0;
    this.body.rest();
    this.shape.forEach((spring, i) => spring.rest(FLAT.rise[i])); // every Flight starts as the first one does
  }

  private fly(now: FlightNow, dt: number): void {
    const { x, y, z } = now.velocity;
    const travel = rampUp(Math.hypot(x, z), FEEL.travel);
    const ways = { travel, rise: (1 - travel) * rampUp(y, FEEL.climb), sink: (1 - travel) * rampUp(-y, FEEL.climb) };
    this.time += dt;
    this.senses.feel(now, dt);
    this.senses.chooseSide(travel, dt);
    const shows = Math.max(travel, ways.rise, ways.sink, this.senses.brake);
    this.share += clamp(shows - this.share, -dt / FEEL.out, dt / FEEL.into);
    this.body.advance(now, this.senses, ways, this.time, dt);
    const speed = Math.hypot(x, y, z);
    this.moveLimbs(ways, speed > 0 ? y / speed : 0, dt);
  }

  /** Where each limb heads now: the mix of shapes, pushed about by the turn, with slow waves from his trunk to his feet. */
  private moveLimbs(ways: Ways, steep: number, dt: number): void {
    const { travel } = ways;
    const rushing = this.senses.fast * travel;
    const loose = mix(FEEL.loose.slow, FEEL.loose.fast, rushing);
    const wave = (rate: number, shift: number): number => Math.sin(FULL_TURN * rate * this.time - shift);
    // Two waves side by side, not one whose rate changes: a changing rate would make him jerk.
    const beat: Beat = (share, shift) => mix(wave(0.55 * share, shift), wave(0.95 * share, shift), rushing) * loose;
    const goal = this.mixOfShapes(ways, steep);
    for (const [i, by] of [...this.trunkPush(beat, travel), ...this.legPush(beat, travel), ...this.armPush(beat, travel)]) goal[i] += by;
    this.shape.forEach((spring, i) => spring.chase(goal[i], FOLLOW[i], SWING_PAST, dt));
  }

  /** The mix of shapes that fits how he flies now. `steep`: the share of his speed that goes up (below 0: down). */
  private mixOfShapes({ travel, rise, sink }: Ways, steep: number): number[] {
    const { fast, fastFor, brake, upperSide } = this.senses;
    const climb = travel * rampUp(steep, FEEL.steep) * FEEL.mostSteep;
    const dive = travel * rampUp(-steep, FEEL.steep) * FEEL.mostSteep;
    const level = travel - climb - dive;
    const burst = 1 - rampUp(fastFor, FEEL.burst);
    const halting = Math.max(0, 1 - travel - rise - sink) * 0.25; // coming to a halt, it fades with the rest
    const amount: Record<ShapeName, number> = {
      easy: level * (1 - fast) + halting + 0.001, // never nothing at all
      burst: level * fast * burst,
      rush: level * fast * (1 - burst),
      rise,
      sink,
      climb,
      dive,
      brake: brake * 1.6,
    };
    const whole = SHAPE_NAMES.reduce((sum, name) => sum + amount[name], 0);
    const numbers = upperSide > 0 ? FLAT : FLAT_RIGHT_SIDE_UP;
    return Array.from({ length: SHAPE_SIZE }, (_, i) => SHAPE_NAMES.reduce((sum, name) => sum + numbers[name][i] * amount[name], 0) / whole);
  }

  /** He looks where he goes: into the turn, and not all the way round with his body when he rolls. */
  private trunkPush(beat: Beat, travel: number): Push {
    const look = clamp(this.senses.turning * 12, -30, 30) - clamp(radToDeg(this.body.rolled) * 0.28, -32, 32);
    return [
      [AT.spine, beat(1, 0) * 6],
      [AT.spine + 1, beat(0.6, 0.4) * 7],
      [AT.spine + 2, beat(0.5, 1.2) * 4],
      [AT.head, beat(1, 2.6) * 4],
      [AT.head + 1, look * Math.max(travel, 0.4)],
    ];
  }

  /** His legs sway, one after the other; turning, they swing out behind him. */
  private legPush(beat: Beat, travel: number): Push {
    const swing = clamp(this.senses.turning * 0.09, -0.4, 0.4) * travel;
    return ([[AT.leftLeg, 1], [AT.rightLeg, -1]] as const).flatMap(([leg, side]): Push => [
      [leg, beat(0.5, side) * 0.06 - swing * side],
      [leg + 2, beat(1, 0.9) * 0.1 + side * beat(0.75, 0) * 0.14],
      [leg + 3, -swing * side * 1.5],
      [leg + 5, beat(1, 1.8) * 0.16 + side * beat(0.75, 1.1) * 0.22],
      [leg + 6, beat(1, 2.6) * 8],
    ]);
  }

  /** His arms float; turning, the one on the outside reaches up and the one on the inside sweeps back. */
  private armPush(beat: Beat, travel: number): Push {
    const reach = clamp(this.senses.turning * 0.12, -0.45, 0.45) * travel;
    return ([[AT.leftArm, 1, 0.3], [AT.rightArm, -1, 1.7]] as const).flatMap(([arm, side, shift]): Push => [
      [arm + 1, beat(0.8, shift) * 0.12 - reach * side],
      [arm + 2, beat(0.6, shift + 1) * 0.1],
      [arm + 4, beat(0.8, shift + 0.9) * 0.2 - reach * side * 1.2],
      [arm + 5, beat(0.6, shift + 1.9) * 0.14],
    ]);
  }
}

/** How quickly he swings round to the way he flies: the share of the rest each second, and the most radians a second. */
const TURN_FOLLOW = 9;
const FASTEST_TURN = 7;

/** He swings round to the way he flies, the shorter way, instead of snapping to it. */
export function turnTowards(heading: number, goal: number, dt: number): number {
  const left = Math.atan2(Math.sin(goal - heading), Math.cos(goal - heading));
  const step = left * (1 - Math.exp(-TURN_FOLLOW * dt));
  return heading + clamp(step, -FASTEST_TURN * dt, FASTEST_TURN * dt);
}
