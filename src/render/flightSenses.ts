/**
 * Spec 014: what his body feels in Flight, worked out from one picture to the next: how he turns, speeds up, brakes and for
 * how long he has flown fast. The looks (flightMotion) follow these, not the keys (reading 9).
 */
import * as THREE from "three";
import type { Vec3 } from "../sim/camera";

/** What the game says about his Flight in this picture. */
export interface FlightNow {
  readonly velocity: Vec3;
  readonly fast: boolean;
  readonly grounded: boolean;
  /** The way he faces, in radians about up. */
  readonly heading: number;
  /** He strikes or is hit: turning to strike is no turn of his flight. */
  readonly busy: boolean;
}

/** Change what he feels here (all Tuning). Speeds in m/s, times in seconds. */
const SENSES = {
  /** How quickly the smoothed numbers follow: the game moves him 60 times a second, whatever the screen draws. */
  follow: 10,
  /** Losing this much speed (m/s each second) he starts to brake, and brakes fully; and how long it rings on. */
  brake: [28, 41],
  brakeRing: 0.5,
  /** How straight back he must be pulled, for it to be a brake and not a sharp turn: from some of it to all of it. */
  straightBack: [0.8, 0.95],
  /** Seconds to pass into fast Flight's looks, and out of them. */
  intoFast: 0.2,
  outOfFast: 0.35,
  /** Turning faster than this (radians per second) he lies into the turn. */
  turns: 0.7,
  /** Flying straight on, seconds before he shifts over to his other side. */
  changeSide: 5,
} as const;

const sizeOf = ({ x, y, z }: Vec3): number => Math.hypot(x, y, z);
/** 0 at `from` and below, 1 at `to` and above, smooth in between. */
export const rampUp = (value: number, [from, to]: readonly [number, number]): number => THREE.MathUtils.smoothstep(value, from, to);
/** The share of his speed that goes up or down, at which his body and limbs start to turn steep, and do so fully (Tuning). */
export const STEEP = [0.25, 0.75] as const;
/** Radians from one heading to another, the shorter way round. */
export const turnBetween = (from: number, to: number): number => Math.atan2(Math.sin(to - from), Math.cos(to - from));

export class FlightSenses {
  /** Radians per second he turns to his left. */
  turning = 0;
  /** His change of speed, in m/s each second. */
  readonly gain = new THREE.Vector3();
  /** 0 to 1: how far he is in fast Flight, and how hard he brakes. */
  fast = 0;
  brake = 0;
  /** Seconds he has flown fast by now. */
  fastFor = 0;
  /** The side he has up: 1 left, -1 right. */
  upperSide = 1;
  private slowing = 0;
  private sinceSide = 0;
  private last: FlightNow | null = null;

  feel(now: FlightNow, dt: number): void {
    const last = this.last ?? now;
    const soft = 1 - Math.exp(-SENSES.follow * dt);
    const turned = turnBetween(last.heading, now.heading);
    this.turning = THREE.MathUtils.lerp(this.turning, now.busy ? 0 : turned / dt, soft);
    this.feelSpeed(now.velocity, last.velocity, soft, dt);
    this.fast += THREE.MathUtils.clamp((now.fast ? 1 : 0) - this.fast, -dt / SENSES.outOfFast, dt / SENSES.intoFast);
    this.fastFor = now.fast ? this.fastFor + dt : 0;
    this.last = now;
  }

  /** He lies into a turn, and now and then shifts over to the other side. `travel` (0 to 1): how much he flies along. */
  chooseSide(travel: number, dt: number): void {
    this.sinceSide += dt * travel;
    const turn = Math.abs(this.turning) > SENSES.turns ? -Math.sign(this.turning) : 0;
    const tired = turn === 0 && this.sinceSide > SENSES.changeSide;
    if (turn !== 0 || tired) this.sinceSide = 0;
    this.upperSide = turn || (tired ? -this.upperSide : this.upperSide);
  }

  /** Out of Flight he feels nothing of it. */
  forget(): void {
    this.last = null;
    this.slowing = this.brake = this.turning = this.fast = this.fastFor = 0;
    this.gain.set(0, 0, 0);
  }

  /** A sharp turn costs speed too, but there he banks: he brakes only when he is pulled straight back along his flight. */
  private feelSpeed(now: Vec3, last: Vec3, soft: number, dt: number): void {
    this.gain.lerp(new THREE.Vector3(now.x - last.x, now.y - last.y, now.z - last.z).divideScalar(dt), soft);
    const before = sizeOf(last);
    this.slowing = THREE.MathUtils.lerp(this.slowing, (before - sizeOf(now)) / dt, soft);
    const pull = this.gain.length() * before;
    const back = pull > 0 ? -(this.gain.x * last.x + this.gain.y * last.y + this.gain.z * last.z) / pull : 0;
    // Coming up or down to a stop he has nothing to sit back against.
    const level = before > 0 ? Math.hypot(last.x, last.z) / before : 0;
    const brakes = rampUp(this.slowing, SENSES.brake) * level * rampUp(back, SENSES.straightBack);
    this.brake = Math.max(brakes, this.brake - dt / SENSES.brakeRing);
  }
}
