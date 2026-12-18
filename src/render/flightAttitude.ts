/**
 * Spec 014 behaviour 2: how his whole body lies in Flight: the lean along his flight, the roll into a turn, and the bob and
 * drift about the spot where the game has him (reading 8: only the drawing moves, never the game's body).
 */
import * as THREE from "three";
import { rampUp, type FlightNow, type FlightSenses } from "./flightSenses";
import { Spring } from "./spring";

/** Change how he lies here (all Tuning), in degrees. The slow waves further down keep him moving: rates in Hz. */
const LIES = {
  /** The share of his speed that goes up or down, at which he starts to stretch out along his flight, and does so fully. */
  steep: [0.25, 0.75],
  /** How far above his line of flight he carries his chest. */
  chestUp: { slow: 34, fast: 5, steep: 13 },
  /** Roll for each radian per second of turning, and the most of it. */
  bank: { slow: 44, fast: 30 },
  mostBank: { slow: 48, fast: 78 },
  /** On the ground there is no room to roll. */
  mostBankOnGround: 25,
  /** Regular Flight: how far he always lies over to one side. */
  side: 9,
  /** How far he sits back when he brakes, and leans back rising or forward sinking. */
  brake: 46,
  climb: 5,
} as const;

const DEGREES = Math.PI / 180;
const FULL_TURN = Math.PI * 2;
const { clamp, lerp: mix } = THREE.MathUtils;

/** How much of each way of flying there is in how he moves now, 0 to 1. */
export interface Ways {
  /** He flies along, whatever way. */
  readonly travel: number;
  /** He goes only up, or only down. */
  readonly rise: number;
  readonly sink: number;
}

/** How his whole body lies: radians, and metres in the frame of his heading (z: behind him). */
export interface Attitude {
  readonly lean: number;
  readonly roll: number;
  readonly tip: number;
  readonly offset: THREE.Vector3;
}

/** A slow wave at `rate` Hz, from -1 to 1. */
type Wave = (rate: number, shift?: number) => number;

export class FlightAttitude {
  private readonly lean = new Spring();
  private readonly roll = new Spring();
  private readonly tip = new Spring();
  private readonly offset = [new Spring(), new Spring(), new Spring()] as const;

  /** Radians he rolls now. */
  get rolled(): number {
    return this.roll.at;
  }

  /** `on`: how much of Flight shows, 0 to 1. */
  at(on: number): Attitude {
    const [x, y, z] = this.offset.map((s) => s.at * on);
    return { lean: this.lean.at * on, roll: this.roll.at * on, tip: this.tip.at * on, offset: new THREE.Vector3(x, y, z) };
  }

  rest(): void {
    for (const spring of [this.lean, this.roll, this.tip, ...this.offset]) spring.rest();
  }

  /** `time`: seconds of Flight so far, which drive the waves. */
  advance(now: FlightNow, senses: FlightSenses, ways: Ways, time: number, dt: number): void {
    const wave: Wave = (rate, shift = 0) => Math.sin(FULL_TURN * rate * time + shift);
    this.leanAlong(now, senses, ways, wave, dt);
    this.rollOver(now, senses, ways.travel, wave, dt);
    this.drift(now, senses, ways.travel, wave, dt);
  }

  private leanAlong({ velocity }: FlightNow, { fast, brake }: FlightSenses, { travel, rise, sink }: Ways, wave: Wave, dt: number): void {
    const speed = Math.hypot(velocity.x, velocity.y, velocity.z);
    const moves = speed > 0.01;
    const along = moves ? Math.acos(clamp(velocity.y / speed, -1, 1)) / DEGREES : 0;
    const steep = moves ? rampUp(Math.abs(velocity.y) / speed, LIES.steep) : 0;
    const chestUp = mix(mix(LIES.chestUp.slow, LIES.chestUp.steep, steep), LIES.chestUp.fast, fast);
    const flying = along - chestUp + wave(0.42) * mix(4, 1.6, fast);
    const still = wave(0.21) * 1.6;
    const goal = travel * flying + (1 - travel) * still + (sink - rise) * LIES.climb - brake * LIES.brake;
    this.lean.chase(goal * DEGREES, 1.5, 0.72, dt);
  }

  /** Upright, a roll about his own length would only spin him on the spot, so it counts as far as he lies; there he tips instead. */
  private rollOver({ grounded }: FlightNow, { fast, turning, upperSide }: FlightSenses, travel: number, wave: Wave, dt: number): void {
    const most = grounded ? LIES.mostBankOnGround : mix(LIES.mostBank.slow, LIES.mostBank.fast, fast);
    const bank = clamp(-turning * mix(LIES.bank.slow, LIES.bank.fast, fast), -most, most);
    const lies = grounded ? 0 : upperSide * LIES.side * (1 - fast);
    const sway = grounded ? 0 : wave(0.27, 1) * mix(11, 5, fast) + wave(0.71) * mix(3, 2.5, fast);
    const flatness = Math.abs(Math.sin(this.lean.at));
    this.roll.chase((bank + lies + sway) * flatness * travel * DEGREES, mix(0.95, 1.25, fast), 0.78, dt);
    this.tip.chase((clamp(turning * 7, -22, 22) * (1 - flatness) + wave(0.33, 2) * 1.5) * DEGREES, 1.2, 0.7, dt);
  }

  /** He hangs back as he speeds up and rides forward as he stops; around that he bobs and drifts. */
  private drift({ heading, grounded }: FlightNow, { fast, gain }: FlightSenses, travel: number, wave: Wave, dt: number): void {
    const ahead = -Math.sin(heading) * gain.x - Math.cos(heading) * gain.z;
    const lag = clamp(ahead * 0.009, -0.4, 0.5);
    const drop = clamp(gain.y * 0.008, -0.28, 0.28);
    const bob = wave(0.5) * mix(0.075, 0.05, fast) + wave(0.83, 1) * 0.022;
    const aside = wave(0.31, 0.5) * travel * mix(0.13, 0.06, fast) + wave(0.23) * 0.03;
    const shiver = fast * travel * (wave(7.3) * 0.007 + wave(11.1, 2) * 0.005);
    const room = grounded ? 0.2 : 1; // his feet stay out of the ground
    const [x, y, z] = this.offset;
    x.chase(aside, 1.5, 0.8, dt);
    y.chase((bob - drop) * room + shiver, 1.7, 0.6, dt);
    z.chase(lag, 1.5, 0.65, dt);
  }
}
