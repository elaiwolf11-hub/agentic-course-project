/**
 * Spec 014 v4 behaviour 2, criteria 8 and 13: the looks of Flight, on Spirit Warrior's real model. Flight's own rules give
 * his speed and the keys' pace, so the looks are checked on the motion a player sees, picture by picture.
 */
import * as THREE from "three";
import { beforeEach, describe, expect, it } from "vitest";
import MOVES from "../public/models/spirit-warrior-moves.glb?inline";
import BODY from "../public/models/spirit-warrior.glb?inline";
import { ON_GROUND, type BodyState } from "../src/render/figure";
import { turnTowards } from "../src/render/flightMotion";
import { ModelFigure, withMoves } from "../src/render/modelFigure";
import type { CharacterMoveName } from "../src/sim/characterMove";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { MOVING_SPEED } from "../src/sim/config";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";
import { flightDirection, flightMove, isFastFlight } from "../src/sim/flight";
import type { SimInput } from "../src/sim/input";
import { input } from "./helpers";
import { readModel } from "./modelFiles";

const FRAME = 1 / 60;
const DEGREES = 180 / Math.PI;
const PLACE = { x: 0, y: 5, z: 0 };
const UP = new THREE.Vector3(0, 1, 0);
const LIMBS = {
  leftUpperArm: ["LeftUpperArm", "LeftLowerArm"],
  leftForearm: ["LeftLowerArm", "LeftHand"],
  rightUpperArm: ["RightUpperArm", "RightLowerArm"],
  rightForearm: ["RightLowerArm", "RightHand"],
  leftThigh: ["LeftUpperLeg", "LeftLowerLeg"],
  leftShin: ["LeftLowerLeg", "LeftFoot"],
  rightThigh: ["RightUpperLeg", "RightLowerLeg"],
  rightShin: ["RightLowerLeg", "RightFoot"],
} as const;
type Limb = keyof typeof LIMBS;
const LIMB_NAMES = Object.keys(LIMBS) as Limb[];
const LIMB_BONES = ["Left", "Right"].flatMap((side) => ["UpperArm", "LowerArm", "Hand", "UpperLeg", "LowerLeg", "Foot"].map((part) => side + part));

/** The keys of each way of flying, by the time in seconds since they were pressed. */
type Keys = (seconds: number) => SimInput;
const WAYS = {
  hovering: () => input(),
  regular: () => input({ forward: true }),
  fast: () => input({ forward: true, fast: true }),
  "steeply up": () => input({ forward: true, pitch: -1.05 }),
  "steeply down": () => input({ forward: true, pitch: 1.2 }),
  "only Space": () => input({ up: true }),
  "only X": () => input({ down: true }),
} as const satisfies Record<string, Keys>;

interface Look {
  /** Degrees his body leans forward from upright, and rolls: positive with his left side up. */
  readonly lean: number;
  readonly roll: number;
  /** The way each limb part points in his body's own frame: x to his left, y to his head, z to his front. */
  readonly limbs: Readonly<Record<Limb, THREE.Vector3>>;
}

class Flier {
  velocity = { x: 0, y: 0, z: 0 };
  heading = 0;
  private flight = { on: true, riseLeft: 0 };

  private constructor(readonly figure: ModelFigure) {}

  static async ready(): Promise<Flier> {
    const [{ scene }, { animations }] = await Promise.all([readModel(BODY), readModel(MOVES)]);
    return new Flier(new ModelFigure(withMoves(scene, animations), STICKMAN_FIGURE));
  }

  /** The part that leans and rolls about his middle. */
  get lying(): THREE.Object3D {
    return this.figure.root.children[0]!;
  }

  /** Flies with the keys for `seconds`; `each` is called on every picture, his bones in place. */
  fly(seconds: number, keys: Keys, each?: () => void, name: CharacterMoveName = "none"): void {
    const stats = SPIRIT_WARRIOR.kit.flight!;
    for (let i = 0; i < Math.round(seconds / FRAME); i++) {
      const pressed = keys(i * FRAME);
      const wanted = { wanted: flightDirection(pressed), up: pressed.up, down: pressed.down, fast: pressed.fast };
      const step = flightMove(this.flight, stats, wanted, this.velocity, FRAME);
      this.velocity = step.velocity;
      this.flight = step.flight;
      this.draw({ ...ON_GROUND, grounded: false, climb: this.velocity.y, flight: { velocity: this.velocity, fast: isFastFlight(wanted) } }, name);
      each?.();
    }
  }

  draw(body: BodyState, name: CharacterMoveName = "none"): void {
    const speed = Math.hypot(this.velocity.x, this.velocity.z);
    if (speed > MOVING_SPEED) this.heading = turnTowards(this.heading, Math.atan2(-this.velocity.x, -this.velocity.z), FRAME);
    this.figure.place(PLACE, this.heading, 0);
    this.figure.show({ name, progress: null }, speed, FRAME, body);
    this.figure.root.updateMatrixWorld(true);
  }

  look(): Look {
    const turn = this.lying.getWorldQuaternion(new THREE.Quaternion());
    // His body's own frame: the model faces -z in the figure, and his left is -x.
    const own = turn.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, Math.PI)).invert();
    const at = (name: string): THREE.Vector3 => this.figure.root.getObjectByName(name)!.getWorldPosition(new THREE.Vector3());
    const ahead = new THREE.Vector3(-Math.sin(this.heading), 0, -Math.cos(this.heading));
    const head = UP.clone().applyQuaternion(turn);
    const left = new THREE.Vector3(-1, 0, 0).applyQuaternion(turn);
    return {
      lean: Math.atan2(head.dot(ahead), head.y) * DEGREES,
      roll: Math.asin(THREE.MathUtils.clamp(left.y, -1, 1)) * DEGREES,
      limbs: Object.fromEntries(
        LIMB_NAMES.map((limb) => [limb, at(LIMBS[limb][1]).sub(at(LIMBS[limb][0])).normalize().applyQuaternion(own)]),
      ) as Record<Limb, THREE.Vector3>,
    };
  }

  /** Every look while he flies with the keys for `seconds`. */
  looks(seconds: number, keys: Keys): Look[] {
    const all: Look[] = [];
    this.fly(seconds, keys, () => all.push(this.look()));
    return all;
  }

  /** The turn of every limb bone in his body's frame. */
  limbTurns(): THREE.Quaternion[] {
    const own = this.lying.getWorldQuaternion(new THREE.Quaternion()).invert();
    return LIMB_BONES.map((name) => own.clone().multiply(this.figure.root.getObjectByName(name)!.getWorldQuaternion(new THREE.Quaternion())));
  }
}

const mean = (numbers: readonly number[]): number => numbers.reduce((sum, n) => sum + n, 0) / numbers.length;

function meanLook(looks: readonly Look[]): Look {
  const limb = (name: Limb): THREE.Vector3 => looks.reduce((sum, l) => sum.add(l.limbs[name]), new THREE.Vector3()).normalize();
  return {
    lean: mean(looks.map((l) => l.lean)),
    roll: mean(looks.map((l) => l.roll)),
    limbs: Object.fromEntries(LIMB_NAMES.map((name) => [name, limb(name)])) as Record<Limb, THREE.Vector3>,
  };
}

/** Degrees the upper arm stands away from his side: 0 hangs down along him, 90 straight out. */
const spread = ({ limbs }: Look): number => Math.min(...[limbs.leftUpperArm, limbs.rightUpperArm].map((arm) => Math.atan2(Math.abs(arm.x), -arm.y) * DEGREES));

describe("spec 014 v4: each way of flying has its own look (criterion 8)", () => {
  let flier: Flier;
  beforeEach(async () => {
    flier = await Flier.ready();
  });

  it("all eight looks differ plainly from each other", async () => {
    const settled = new Map<string, Look>();
    for (const [way, keys] of Object.entries(WAYS)) {
      const one = await Flier.ready();
      one.fly(3, keys);
      settled.set(way, meanLook(one.looks(4, keys)));
    }
    flier.fly(2, WAYS.fast);
    settled.set("stopping", meanLook(flier.looks(0.6, WAYS.hovering).slice(15)));
    const entries = [...settled];
    for (const [i, [a, one]] of entries.entries()) {
      for (const [b, other] of entries.slice(i + 1)) {
        const apart = Math.max(Math.abs(one.lean - other.lean), ...LIMB_NAMES.map((l) => one.limbs[l].angleTo(other.limbs[l]) * DEGREES));
        expect(apart, `${a} and ${b}`).toBeGreaterThan(15);
      }
    }
  });

  it("hovering he plays his idle moves of the ground, and only his drawn body bobs (reading 8)", async () => {
    const standing = await Flier.ready();
    const heights: number[] = [];
    flier.fly(5, WAYS.hovering, () => heights.push(flier.lying.position.y));
    for (let i = 0; i < 300; i++) standing.draw(ON_GROUND);
    for (const limb of LIMB_NAMES) expect(flier.look().limbs[limb].angleTo(standing.look().limbs[limb]) * DEGREES, limb).toBeLessThan(3);
    expect(Math.abs(flier.look().lean)).toBeLessThan(5);
    expect(Math.max(...heights) - Math.min(...heights)).toBeGreaterThan(0.05);
    expect(Math.max(...heights.map(Math.abs))).toBeLessThan(0.2);
    expect(flier.figure.root.position).toEqual(new THREE.Vector3(PLACE.x, PLACE.y, PLACE.z));
  });

  it("regular: half upright, arms loosely down, one knee drawn up and the other leg trailing", () => {
    flier.fly(2, WAYS.regular);
    const look = meanLook(flier.looks(2, WAYS.regular));
    expect(look.lean).toBeGreaterThan(45);
    expect(look.lean).toBeLessThan(68);
    expect(spread(look)).toBeLessThan(60);
    expect(look.limbs.leftThigh.angleTo(look.limbs.rightThigh) * DEGREES).toBeGreaterThan(20);
  });

  it("regular, straight on: he shifts a little from side to side, but never turns over onto his side or rolls round", () => {
    flier.fly(1, WAYS.regular);
    const looks = flier.looks(30, WAYS.regular);
    expect(Math.max(...looks.map((l) => Math.abs(l.roll)))).toBeLessThan(35);
    expect(Math.max(...looks.map(spread))).toBeLessThan(70); // never flat with his arms spread wide
    const halves = [0, 1, 2, 3, 4].map((i) => Math.sign(looks[i * 300 + 240]!.limbs.leftThigh.z - looks[i * 300 + 240]!.limbs.rightThigh.z));
    expect(new Set(halves).size).toBe(2); // the knee that is drawn up changes
  });

  it("leans into a turn, the more so in fast Flight", async () => {
    const turnLeft = (fast: boolean): Keys => (t) => input({ forward: true, fast, yaw: t * 1.6 });
    const rolls = [];
    for (const fast of [false, true]) {
      const one = await Flier.ready();
      one.fly(2, turnLeft(fast));
      rolls.push(mean(one.looks(2, (t) => turnLeft(fast)(t + 2)).map((l) => l.roll)));
    }
    expect(rolls[0]).toBeLessThan(-15); // his left side goes down in a left turn
    expect(rolls[1]).toBeLessThan(-25);
    const right = await Flier.ready();
    right.fly(2, (t) => input({ forward: true, yaw: -t * 1.6 }));
    expect(right.look().roll).toBeGreaterThan(10);
  });

  it("fast: flat, his arms thrown out as he sets off and then back by his hips", () => {
    const first = flier.looks(0.6, WAYS.fast).at(-1)!;
    flier.fly(2, WAYS.fast);
    const then = meanLook(flier.looks(2, WAYS.fast));
    expect(then.lean).toBeGreaterThan(75);
    expect(then.lean).toBeLessThan(100);
    expect(spread(first)).toBeGreaterThan(60);
    expect(spread(then)).toBeLessThan(55);
  });

  it("steeply up he climbs chest first along his flight, steeply down he dives head first", async () => {
    const diving = await Flier.ready();
    flier.fly(3, WAYS["steeply up"]);
    diving.fly(3, WAYS["steeply down"]);
    expect(flier.look().lean).toBeLessThan(35);
    expect(diving.look().lean).toBeGreaterThan(130);
  });

  it("only Space: he rises upright, one knee raised; only X: he sinks with his arms lifted", async () => {
    const sinking = await Flier.ready();
    flier.fly(3, WAYS["only Space"]);
    sinking.fly(3, WAYS["only X"]);
    for (const one of [flier, sinking]) expect(Math.abs(one.look().lean)).toBeLessThan(20);
    expect(flier.look().limbs.leftThigh.z).toBeGreaterThan(0.6);
    expect(spread(sinking.look())).toBeGreaterThan(70);
  });

  it("stopping: he sits back against the air for a moment, then hovers", () => {
    flier.fly(2, WAYS.fast);
    const looks = flier.looks(1.2, WAYS.hovering);
    expect(Math.min(...looks.map((l) => l.lean))).toBeLessThan(-8);
    flier.fly(2, WAYS.hovering);
    expect(Math.abs(flier.look().lean)).toBeLessThan(5);
  });

  it("Shift held against a wall that stops him is the hover look (reading 9)", () => {
    for (let i = 0; i < 180; i++) flier.draw({ ...ON_GROUND, grounded: false, flight: { velocity: { x: 0, y: 0, z: 0 }, fast: true } });
    expect(Math.abs(flier.look().lean)).toBeLessThan(5);
  });

  it("is never a still picture: his limbs keep moving in every way of flying", async () => {
    for (const way of ["regular", "fast", "steeply up", "steeply down", "only Space", "only X"] as const) {
      const one = await Flier.ready();
      one.fly(3, WAYS[way]);
      const looks = one.looks(2, WAYS[way]);
      for (const limb of ["leftShin", "rightForearm"] as const) {
        expect(Math.max(...looks.map((l) => l.limbs[limb].angleTo(looks[0]!.limbs[limb]) * DEGREES)), `${way}: ${limb}`).toBeGreaterThan(2);
      }
    }
  });

  it("the feet beam and a pin keep their own poses: Flight's lean and shape let go of him", async () => {
    for (const name of ["superman", "pinned"] as const) {
      const flying = await Flier.ready();
      const plain = await Flier.ready();
      flying.fly(1.5, WAYS.fast);
      for (let i = 0; i < 90; i++) plain.draw(ON_GROUND); // the same moment of his breathing
      flying.fly(1, WAYS.hovering, undefined, name);
      for (let i = 0; i < 60; i++) plain.draw({ ...ON_GROUND, grounded: false }, name);
      expect(flying.lying.rotation.x).toBeCloseTo(0, 6);
      expect(flying.lying.position.length()).toBeCloseTo(0, 6);
      for (const limb of LIMB_NAMES) expect(flying.look().limbs[limb].angleTo(plain.look().limbs[limb]) * DEGREES, `${name}: ${limb}`).toBeLessThan(1);
    }
  });

  it("the look of fast Flight does not come back when the next Flight starts", async () => {
    const REGULAR = { x: 0, y: 0, z: -SPIRIT_WARRIOR.kit.flight!.slowSpeed };
    const looksAfter = async (first: Keys): Promise<Look[]> => {
      const flier = await Flier.ready();
      flier.fly(1.5, first);
      flier.velocity = REGULAR;
      for (let i = 0; i < 60; i++) flier.draw(ON_GROUND);
      return flier.looks(0.5, WAYS.regular);
    };
    const [afterFast, afterRegular] = [await looksAfter(WAYS.fast), await looksAfter(WAYS.regular)];
    afterFast.forEach((look, i) => {
      expect(Math.abs(look.lean - afterRegular[i]!.lean)).toBeLessThan(1);
      for (const limb of LIMB_NAMES) expect(look.limbs[limb].angleTo(afterRegular[i]!.limbs[limb]) * DEGREES, limb).toBeLessThan(3);
    });
  });

  it("F in the air ends the looks of Flight: he takes the poses of the air", async () => {
    const plain = await Flier.ready();
    const falling = { ...ON_GROUND, grounded: false, climb: -10 };
    flier.fly(2, WAYS.regular);
    for (let i = 0; i < 60; i++) {
      flier.draw(falling);
      plain.draw(falling);
    }
    expect(flier.lying.rotation.x).toBeCloseTo(0, 6);
    for (const limb of LIMB_NAMES) expect(flier.look().limbs[limb].angleTo(plain.look().limbs[limb]) * DEGREES, limb).toBeLessThan(1);
  });
});

describe("spec 014 v4: his limbs never jump or bend the wrong way (criterion 13)", () => {
  /** Degrees in one picture: in steady flight (reading 21), and at every moment, where more would be a flip or a spin. */
  const MOST_TURN = 8;
  const FLIP = 30;
  /** Seconds after he sets off from the hover, before he is flying (reading 21). */
  const SETTING_OFF = 0.3;
  /** The 8 degrees do not count while he hovers: there he plays the idle moves of the ground. */
  const isFlying = (way: string, t: number): boolean => {
    if (way === "hovering") return false;
    return way === "setting off and stopping" ? t % 2 > SETTING_OFF && t % 2 < 1 : t > SETTING_OFF;
  };
  const EVERY_WAY: Readonly<Record<string, Keys>> = {
    ...WAYS,
    "regular, weaving": (t) => input({ forward: true, yaw: Math.sin(t * 1.5) * 2 }),
    "fast, weaving": (t) => input({ forward: true, fast: true, yaw: Math.sin(t * 1.5) * 2 }),
    "setting off and stopping": (t) => (t % 2 < 1 ? input({ forward: true, fast: t % 4 > 2 }) : input()),
    "up and down": (t) => input({ forward: true, pitch: Math.sin(t) * 1.05 }),
  };

  it.each(Object.entries(EVERY_WAY))("%s, for 30 seconds", async (way, keys) => {
    const flier = await Flier.ready();
    flier.fly(1, WAYS.hovering);
    let before = flier.limbTurns();
    let pictures = 0;
    const worst = { flying: { turn: 0, bone: "" }, ever: { turn: 0, bone: "" } };
    const joints = { knee: Infinity, elbow: Infinity };
    flier.fly(30, keys, () => {
      const now = flier.limbTurns();
      now.forEach((turn, i) => {
        const by = turn.angleTo(before[i]!) * DEGREES;
        if (by > worst.ever.turn) worst.ever = { turn: by, bone: LIMB_BONES[i]! };
        if (by > worst.flying.turn && isFlying(way, pictures * FRAME)) worst.flying = { turn: by, bone: LIMB_BONES[i]! };
      });
      pictures += 1;
      before = now;
      const { limbs } = flier.look();
      /** How far the lower part bends towards `way` (1 his front, -1 his back), seen across the upper part. */
      const bend = (upper: THREE.Vector3, lower: THREE.Vector3, way: number): number =>
        lower.dot(new THREE.Vector3(0, 0, way).addScaledVector(upper, -upper.z * way).normalize());
      joints.knee = Math.min(joints.knee, bend(limbs.leftThigh, limbs.leftShin, -1), bend(limbs.rightThigh, limbs.rightShin, -1));
      joints.elbow = Math.min(joints.elbow, bend(limbs.leftUpperArm, limbs.leftForearm, 1), bend(limbs.rightUpperArm, limbs.rightForearm, 1));
    });
    expect(worst.flying.turn, worst.flying.bone).toBeLessThan(MOST_TURN);
    expect(worst.ever.turn, `${worst.ever.bone} flips`).toBeLessThan(FLIP);
    expect(joints.knee, "a knee bends forward").toBeGreaterThan(-0.02);
    expect(joints.elbow, "an elbow bends backward").toBeGreaterThan(-0.02);
  });
});

describe("spec 014 v4: he swings round to the way he flies", () => {
  it("turns the shorter way, never past it and never faster than a set pace", () => {
    let heading = 3;
    const goal = -3; // the short way is on through half a turn
    for (let i = 0; i < 120; i++) {
      const next = turnTowards(heading, goal, FRAME);
      expect(next).toBeGreaterThanOrEqual(heading);
      expect(next - heading).toBeLessThanOrEqual(7 * FRAME + 1e-9);
      heading = next;
    }
    expect(heading).toBeCloseTo(goal + 2 * Math.PI, 3);
  });
});
