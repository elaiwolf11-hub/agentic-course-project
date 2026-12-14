/** Spec 008d behaviours 1 and 3: the model's bones stand and run as the game reports, with moves from a file of their own. */
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { ModelFigure, withMoves } from "../src/render/modelFigure";
import type { CharacterMoveName } from "../src/sim/characterMove";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { MOVING_SPEED } from "../src/sim/config";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";
import { barWithBones } from "./bodyWithBones";

const FRAME = 1 / 60;
const FULL_SPEED = SPIRIT_WARRIOR.kit.runSpeed!;
const RUN_CLIP_SECONDS = 100; // long, so its time reads straight from the pose
const STAND_TURN = -0.5;

/** A stand-in clip that turns `bone` about x from `from` to `to` radians. */
function turning(name: string, bone: string, seconds: number, from: number, to: number): THREE.AnimationClip {
  const turn = (x: number): number[] => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, 0, 0)).toArray();
  return new THREE.AnimationClip(name, seconds, [new THREE.QuaternionKeyframeTrack(`${bone}.quaternion`, [0, seconds], [...turn(from), ...turn(to)])]);
}

/** Standing holds `Chest` at STAND_TURN; running turns it from 0 to 1 radian, so its turn tells how far the run has played. */
function clips(): THREE.AnimationClip[] {
  return [turning("stand", "Chest", 1, STAND_TURN, STAND_TURN), turning("run", "Chest", RUN_CLIP_SECONDS, 0, 1)];
}

interface Shown {
  readonly turn: () => number;
  readonly show: (seconds: number, speed: number, grounded?: boolean, name?: CharacterMoveName) => void;
}

function shown(): Shown {
  const { model, upper } = barWithBones();
  const figure = new ModelFigure(withMoves(model, clips()), STICKMAN_FIGURE);
  return {
    turn: () => new THREE.Euler().setFromQuaternion(upper.quaternion).x,
    show: (seconds, speed, grounded = true, name = "none") => {
      for (let i = 0; i < Math.round(seconds / FRAME); i++) {
        figure.place({ x: 0, y: 0, z: 0 }, 0, 0);
        figure.show({ name, progress: null }, speed, FRAME, grounded);
      }
    },
  };
}

/** How far the run plays in half a second, once he is fully running at `speed`. */
function runPlayedAt(speed: number): number {
  const f = shown();
  f.show(0.5, speed);
  const before = f.turn();
  f.show(0.5, speed);
  return f.turn() - before;
}

describe("spec 008d behaviour 1: he stands and he runs", () => {
  it("stands from the first picture on, and runs while he moves", () => {
    const f = shown();
    expect(f.turn()).toBeCloseTo(STAND_TURN, 5);
    f.show(1, 0);
    expect(f.turn()).toBeCloseTo(STAND_TURN, 5);
    f.show(1, FULL_SPEED);
    expect(f.turn()).toBeGreaterThan(0);
    f.show(1, 0);
    expect(f.turn()).toBeCloseTo(STAND_TURN, 5);
  });

  it("runs from the speed at which he turns the way he moves", () => {
    const f = shown();
    f.show(0.5, MOVING_SPEED * 0.9);
    expect(f.turn()).toBeCloseTo(STAND_TURN, 5);
    f.show(0.5, MOVING_SPEED * 1.1);
    expect(f.turn()).toBeGreaterThan(STAND_TURN / 2);
  });

  it("passes smoothly between the two, both ways", () => {
    const f = shown();
    for (const speed of [FULL_SPEED, 0]) {
      let last = f.turn();
      let frames = 0;
      for (let i = 0; i < 30; i++) {
        f.show(FRAME, speed);
        const step = Math.abs(f.turn() - last);
        expect(step).toBeLessThan(Math.abs(STAND_TURN) / 4);
        if (step > 0.02) frames++;
        last = f.turn();
      }
      expect(frames).toBeGreaterThan(4);
    }
  });

  it("his legs go faster when he goes faster, up to 2 times the clip's own speed", () => {
    expect(runPlayedAt(6)).toBeGreaterThan(runPlayedAt(3) * 1.5);
    const asMade = 0.5 / RUN_CLIP_SECONDS;
    expect(runPlayedAt(FULL_SPEED) / asMade).toBeCloseTo(2, 1);
    expect(runPlayedAt(FULL_SPEED * 5) / asMade).toBeCloseTo(2, 1); // a dash
  });

  it("in the air his limbs hold the pose he left the ground in, and go on from there when he lands (reading 4)", () => {
    const f = shown();
    f.show(0.5, FULL_SPEED);
    const leaving = f.turn();
    f.show(1, FULL_SPEED, false);
    expect(f.turn()).toBe(leaving);
    f.show(0.5, FULL_SPEED);
    expect(f.turn() - leaving).toBeCloseTo(1 / RUN_CLIP_SECONDS, 2);
  });

  it("while the feet beam flies him he holds the standing pose (reading 4)", () => {
    const f = shown();
    f.show(0.5, FULL_SPEED);
    f.show(0.5, FULL_SPEED, false, "superman");
    expect(f.turn()).toBeCloseTo(STAND_TURN, 5);
  });

  it.each(["punch-left", "punch-right", "push"] as const)("a %s has no limbs of its own yet: he goes on running (reading 5)", (name) => {
    const f = shown();
    f.show(0.5, FULL_SPEED);
    const before = f.turn();
    f.show(0.5, FULL_SPEED, true, name);
    expect(f.turn()).toBeGreaterThan(before);
  });
});

describe("spec 008d behaviour 3: the model can be swapped", () => {
  it("a body that lacks a bone the moves need is a failed load (criterion 10)", () => {
    const { model, upper } = barWithBones();
    upper.name = "Torso";
    expect(() => withMoves(model, clips())).toThrow(/Chest/);
  });

  it("a body with no bones at all is a failed load too", () => {
    const still = new THREE.Group().add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()));
    expect(() => withMoves(still, clips())).toThrow(/Chest/);
  });

  it.each(["stand", "run"])("a moves file without %s is a failed load", (name) => {
    expect(() => withMoves(barWithBones().model, clips().filter((c) => c.name !== name))).toThrow(new RegExp(name));
  });
});
