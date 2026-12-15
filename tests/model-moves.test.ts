/** Spec 008d behaviours 1 and 3: the model's bones stand and run as the game reports, with moves from a file of their own. */
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { ON_GROUND } from "../src/render/figure";
import { ModelFigure, withMoves } from "../src/render/modelFigure";
import type { CharacterMoveName } from "../src/sim/characterMove";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { MOVING_SPEED } from "../src/sim/config";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";
import { barWithBones } from "./bodyWithBones";
import { RUN_CLIP_SECONDS, standInMoves, TURN } from "./standInMoves";

const FRAME = 1 / 60;
const FULL_SPEED = SPIRIT_WARRIOR.kit.runSpeed!;
const STAND_TURN = TURN.stand;

interface Shown {
  readonly turn: () => number;
  readonly show: (seconds: number, speed: number, name?: CharacterMoveName) => void;
}

function shown(): Shown {
  const { model, upper } = barWithBones();
  const figure = new ModelFigure(withMoves(model, standInMoves()), STICKMAN_FIGURE);
  return {
    turn: () => new THREE.Euler().setFromQuaternion(upper.quaternion).x,
    show: (seconds, speed, name = "none") => {
      for (let i = 0; i < Math.round(seconds / FRAME); i++) {
        figure.place({ x: 0, y: 0, z: 0 }, 0, 0);
        figure.show({ name, progress: null }, speed, FRAME, ON_GROUND);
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

  it.each(["punch-left", "punch-right", "push"] as const)("a %s has no limbs of its own yet: he goes on running (reading 5)", (name) => {
    const f = shown();
    f.show(0.5, FULL_SPEED);
    const before = f.turn();
    f.show(0.5, FULL_SPEED, name);
    expect(f.turn()).toBeGreaterThan(before);
  });
});

describe("spec 008d behaviour 3: the model can be swapped", () => {
  it("a body that lacks a bone the moves need is a failed load (criterion 10)", () => {
    const { model, upper } = barWithBones();
    upper.name = "Torso";
    expect(() => withMoves(model, standInMoves())).toThrow(/Chest/);
  });

  it("a body with no bones at all is a failed load too", () => {
    const still = new THREE.Group().add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()));
    expect(() => withMoves(still, standInMoves())).toThrow(/Chest/);
  });

  it.each(["run", ...Object.keys(TURN)])("a moves file without %s is a failed load", (name) => {
    expect(() => withMoves(barWithBones().model, standInMoves().filter((c) => c.name !== name))).toThrow(new RegExp(name));
  });
});
