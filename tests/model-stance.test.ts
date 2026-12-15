/** Spec 008d criterion 19: after 2 to 3 seconds of standing still he goes into his fighting stance. */
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { ON_GROUND, type BodyState } from "../src/render/figure";
import { ModelFigure, withMoves } from "../src/render/modelFigure";
import type { CharacterMoveName } from "../src/sim/characterMove";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";
import { barWithBones } from "./bodyWithBones";
import { RUN_CLIP_SECONDS, STANCE_TURN, standInMoves, TURN } from "./standInMoves";

const FRAME = 1 / 60;
const FULL_SPEED = SPIRIT_WARRIOR.kit.runSpeed!;
/** The user's "2-3 seconds", and the time it may take him at most to pass into the stance. */
const SOONEST = 2;
const LATEST = 3;
const PASS = 1;

interface Shown {
  readonly turn: () => number;
  readonly show: (seconds: number, speed?: number, name?: CharacterMoveName, body?: Partial<BodyState>) => void;
}

function shown(): Shown {
  const { model, upper } = barWithBones();
  const figure = new ModelFigure(withMoves(model, standInMoves()), STICKMAN_FIGURE);
  let last = ON_GROUND;
  return {
    turn: () => new THREE.Euler().setFromQuaternion(upper.quaternion).x,
    show: (seconds, speed = 0, name = "none", body = {}) => {
      last = { ...last, ...body };
      for (let i = 0; i < Math.round(seconds / FRAME); i++) {
        figure.place({ x: 0, y: 0, z: 0 }, 0, 0);
        figure.show({ name, progress: null }, speed, FRAME, last);
      }
    },
  };
}

/** How long the stance has played, read from the pose; he must be all in it. */
const stancePlayed = (f: Shown): number => (STANCE_TURN - f.turn()) * RUN_CLIP_SECONDS;

function inStance(): Shown {
  const f = shown();
  f.show(LATEST + PASS);
  expect(stancePlayed(f)).toBeGreaterThan(0);
  return f;
}

/** He stands still from now on: the first pose for at least 2 s, and all in the stance soon after 3 s. */
function waitsAgain(f: Shown): void {
  f.show(SOONEST - 0.1);
  expect(f.turn()).toBeCloseTo(TURN.stand, 3);
  f.show(LATEST + PASS - SOONEST);
  expect(stancePlayed(f)).toBeGreaterThan(0);
}

describe("spec 008d criterion 19: the fighting stance", () => {
  it("starts after 2 to 3 seconds of standing still", () => waitsAgain(shown()));

  it("goes on for as long as he stands, with no pause", () => {
    const f = inStance();
    const before = stancePlayed(f);
    f.show(20);
    expect(stancePlayed(f) - before).toBeCloseTo(20, 1);
  });

  it("starts from its first moment every time, where his feet stand as in the first pose", () => {
    const f = inStance();
    expect(stancePlayed(f)).toBeLessThan(LATEST + PASS - SOONEST);
    f.show(10);
    f.show(0.5, FULL_SPEED);
    f.show(LATEST + PASS);
    expect(stancePlayed(f)).toBeLessThan(LATEST + PASS - SOONEST);
  });

  it("is passed into smoothly", () => {
    const f = shown();
    f.show(SOONEST);
    let before = f.turn();
    let frames = 0;
    for (let i = 0; i < (LATEST + PASS - SOONEST) / FRAME; i++) {
      f.show(FRAME);
      expect(Math.abs(f.turn() - before)).toBeLessThan(0.06);
      if (Math.abs(f.turn() - before) > 0.01) frames++;
      before = f.turn();
    }
    expect(frames).toBeGreaterThan(15);
  });

  it.each([
    ["a run", FULL_SPEED, "none", {}],
    ["a jump", 0, "none", { grounded: false, climb: 20, jumps: 1 }],
    ["a punch", 0, "punch-right", {}],
    ["a push", 0, "push", {}],
    ["the feet beam", 0, "superman", { grounded: false, climb: 20 }],
    ["a pin", 0, "pinned", {}],
    ["a hit that does not move him", 0, "none", { hits: 1 }],
  ] as const)("%s ends it, and then he has to stand still for 2 to 3 seconds again", (_what, speed, name, body) => {
    const f = inStance();
    f.show(0.15, speed, name, body);
    f.show(0.25, 0, "none", { grounded: true, climb: 0 });
    expect(f.turn()).toBeCloseTo(TURN.stand, 1);
    const g = shown();
    g.show(SOONEST - 0.2);
    g.show(0.15, speed, name, body);
    g.show(0.2, 0, "none", { grounded: true, climb: 0 });
    waitsAgain(g);
  });

  it("goes straight from the stance into the run, without the first pose in between", () => {
    const f = inStance();
    const from = f.turn();
    f.show(4 * FRAME, FULL_SPEED);
    const passed = (4 * FRAME) / 0.15;
    expect(f.turn()).toBeCloseTo(from * (1 - passed), 1);
  });

  it("goes straight from the stance into a jump too", () => {
    const f = inStance();
    const from = f.turn();
    f.show(0.1, 0, "none", { grounded: false, climb: 20, jumps: 1 });
    const half = (from + TURN["rise-right"]) / 2;
    expect(f.turn()).toBeCloseTo(half, 1);
  });
});
