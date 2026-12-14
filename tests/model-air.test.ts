/** Spec 008d v6: how the model jumps, flips and flies with the feet beam. */
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { JumpState } from "../src/render/figure";
import { ModelFigure, withMoves } from "../src/render/modelFigure";
import type { CharacterMoveName } from "../src/sim/characterMove";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";
import { barWithBones } from "./bodyWithBones";
import { standInMoves, TURN } from "./standInMoves";

const FRAME = 1 / 60;
const FULL_SPEED = SPIRIT_WARRIOR.kit.runSpeed!;
const GOING_UP = 20;
const GOING_DOWN = -20;
const CENTRE = { x: 1, y: 5, z: 2 };

interface Shown {
  readonly figure: ModelFigure;
  /** Which pose he shows, read from the turn of `Chest`. */
  readonly turn: () => number;
  /** Where the top of his body points, seen from the side: 0 is up, 90 the way he faces, -90 behind him. */
  readonly tilt: () => number;
  readonly show: (seconds: number, jump?: Partial<JumpState>, name?: CharacterMoveName, speed?: number) => void;
}

function shown(): Shown {
  const { model, lower, upper } = barWithBones();
  const figure = new ModelFigure(withMoves(model, standInMoves()), STICKMAN_FIGURE);
  let last: JumpState = { grounded: true, climb: 0, jumps: 0, airJumps: 0 };
  return {
    figure,
    turn: () => new THREE.Euler().setFromQuaternion(upper.quaternion).x,
    tilt: () => {
      figure.root.updateMatrixWorld(true);
      const up = upper.getWorldPosition(new THREE.Vector3()).sub(lower.getWorldPosition(new THREE.Vector3()));
      return THREE.MathUtils.radToDeg(Math.atan2(-up.z, up.y));
    },
    show: (seconds, jump = {}, name = "none", speed = 0) => {
      last = { ...last, ...jump };
      for (let i = 0; i < Math.round(seconds / FRAME); i++) {
        figure.place(CENTRE, 0, 0);
        figure.show({ name, progress: null }, speed, FRAME, last);
      }
    },
  };
}

/** A figure that jumped from the ground and is on its way up. */
function rising(): Shown {
  const f = shown();
  f.show(0.5);
  f.show(0.5, { grounded: false, climb: GOING_UP, jumps: 1 });
  return f;
}

const isRise = (turn: number): boolean => [TURN["rise-left"], TURN["rise-right"]].some((t) => Math.abs(turn - t) < 0.01);
const isFall = (turn: number): boolean => [TURN["fall-left"], TURN["fall-right"]].some((t) => Math.abs(turn - t) < 0.01);

describe("spec 008d criterion 14: a jump has poses of its own", () => {
  it("shows the rising pose on the way up and the falling pose on the way down", () => {
    const f = rising();
    expect(isRise(f.turn())).toBe(true);
    f.show(0.5, { climb: GOING_DOWN });
    expect(isFall(f.turn())).toBe(true);
  });

  it("lands back in his run, whose legs stood still in the air", () => {
    const f = shown();
    f.show(0.5, {}, "none", FULL_SPEED);
    const leaving = f.turn();
    f.show(1, { grounded: false, climb: GOING_UP, jumps: 1 }, "none", FULL_SPEED);
    f.show(0.5, { grounded: true, climb: 0 }, "none", FULL_SPEED);
    expect(f.turn() - leaving).toBeCloseTo(0.01, 2); // the run played half a second more, at twice its pace
  });

  it("stepping off an edge shows the falling pose only", () => {
    const f = shown();
    f.show(0.5);
    f.show(0.5, { grounded: false, climb: GOING_DOWN });
    expect(isFall(f.turn())).toBe(true);
  });

  it("passes smoothly into the air and out of it (criterion 3)", () => {
    const f = shown();
    f.show(0.5);
    const changes: Partial<JumpState>[] = [{ grounded: false, climb: GOING_UP, jumps: 1 }, { grounded: true, climb: 0 }];
    for (const change of changes) {
      let before = f.turn();
      let frames = 0;
      for (let i = 0; i < 30; i++) {
        f.show(FRAME, change);
        const step = Math.abs(f.turn() - before);
        expect(step).toBeLessThan(0.35);
        if (step > 0.01) frames++;
        before = f.turn();
      }
      expect(frames).toBeGreaterThan(4);
    }
  });
});

/** The biggest change of his pose from one picture to the next while `act` plays `frames` pictures. */
function biggestStep(f: Shown, frames: number, act: () => void): number {
  const steps: number[] = [];
  for (let i = 0; i < frames; i++) {
    const before = f.turn();
    act();
    steps.push(Math.abs(f.turn() - before));
  }
  return Math.max(...steps);
}

describe("spec 008d criterion 14: a jump while he falls", () => {
  it("passes smoothly from the falling pose to the rising one", () => {
    const f = rising();
    f.show(0.5, { climb: GOING_DOWN });
    expect(isFall(f.turn())).toBe(true);
    expect(biggestStep(f, 60, () => f.show(FRAME, { climb: GOING_UP, jumps: 2, airJumps: 1 }))).toBeLessThan(0.15);
    expect(isRise(f.turn())).toBe(true);
  });

  it("a new jump from the ground starts in the rising pose, not in the falling one of the last landing", () => {
    const f = rising();
    f.show(0.5, { climb: GOING_DOWN });
    f.show(0.5, { grounded: true, climb: 0 });
    const highest = TURN["rise-right"];
    for (let i = 0; i < 30; i++) {
      f.show(FRAME, { grounded: false, climb: GOING_UP, jumps: 2 });
      expect(f.turn()).toBeLessThan(highest + 0.01);
    }
  });
});

describe("spec 008d criterion 16: every jump raises the other knee", () => {
  it("changes the leg with every jump", () => {
    const f = rising();
    const turns = [f.turn()];
    for (const jumps of [2, 3]) {
      f.show(0.5, { grounded: true, climb: 0 });
      f.show(0.5, { grounded: false, climb: GOING_UP, jumps });
      turns.push(f.turn());
    }
    expect(turns.every(isRise)).toBe(true);
    expect(Math.abs(turns[1]! - turns[0]!)).toBeGreaterThan(0.1);
    expect(turns[2]).toBeCloseTo(turns[0]!, 3);
  });

  it("keeps the leg of the last jump when he steps off an edge (reading 15)", () => {
    const f = rising();
    f.show(0.5, { climb: GOING_DOWN });
    const jumped = f.turn();
    f.show(0.5, { grounded: true, climb: 0 });
    f.show(0.5, { grounded: false, climb: GOING_DOWN });
    expect(f.turn()).toBeCloseTo(jumped, 3);
  });

  it("the jump in the air changes the leg too", () => {
    const f = rising();
    const first = f.turn();
    f.show(1, { jumps: 2, airJumps: 1 });
    expect(isRise(f.turn())).toBe(true);
    expect(Math.abs(f.turn() - first)).toBeGreaterThan(0.1);
  });
});

describe("spec 008d criterion 17: the double jump is a flip", () => {
  /** The tilt after each picture of `seconds`, added up, so a whole turn reads as 360. */
  function turned(f: Shown, seconds: number, jump: Partial<JumpState>, name: CharacterMoveName = "none"): number[] {
    const sums: number[] = [];
    let sum = 0;
    let before = f.tilt();
    for (let i = 0; i < Math.round(seconds / FRAME); i++) {
      f.show(FRAME, jump, name);
      const now = f.tilt();
      sum += THREE.MathUtils.euclideanModulo(now - before + 180, 360) - 180;
      before = now;
      sums.push(sum);
    }
    return sums;
  }
  const AGAIN = { jumps: 2, airJumps: 1 };

  it("turns him over once, forward, rolled up, and ends upright", () => {
    const f = rising();
    const half = turned(f, 0.27, AGAIN);
    expect(half.at(-1)).toBeGreaterThan(90);
    expect(half.at(-1)).toBeLessThan(270);
    expect(f.turn()).toBeCloseTo(TURN.tuck, 1);
    const all = half.at(-1)! + turned(f, 0.6, {}).at(-1)!;
    expect(all).toBeCloseTo(360, 1);
    expect(f.tilt()).toBeCloseTo(0, 3);
    expect(isRise(f.turn())).toBe(true);
  });

  it("is only how he is drawn: the body the game and the camera use stays where it is, upright", () => {
    const f = rising();
    f.show(0.27, AGAIN);
    expect(f.figure.root.position.toArray()).toEqual([CENTRE.x, CENTRE.y, CENTRE.z]);
    expect(f.figure.root.rotation.x).toBeCloseTo(0);
  });

  it("a jump from the ground does not flip him", () => {
    const f = rising();
    f.show(0.5, { grounded: true, climb: 0 });
    for (const sum of turned(f, 0.5, { grounded: false, climb: GOING_UP, jumps: 2 })) expect(sum).toBeCloseTo(0, 3);
  });

  it("still flips when the game shows a picture with no time in between", () => {
    const f = rising();
    f.figure.show({ name: "none", progress: null }, 0, 0, { grounded: false, climb: GOING_UP, ...AGAIN });
    expect(turned(f, 0.8, AGAIN).at(-1)).toBeCloseTo(360, 1);
  });

  it.each(["punch-right", "push"] as const)("a jump during a %s flips as soon as it is over (reading 15)", (name) => {
    const f = rising();
    f.show(0.05, {}, name);
    expect(turned(f, 0.1, AGAIN, name).at(-1)).toBeCloseTo(0, 3);
    expect(turned(f, 0.8, {}).at(-1)).toBeCloseTo(360, 1);
    expect(turned(f, 0.8, {}).at(-1)).toBeCloseTo(0, 3); // once
  });

  it.each([
    ["he lands", { grounded: true, climb: 0 }, "none"],
    ["the feet beam takes him", {}, "superman"],
    ["he is pinned", {}, "pinned"],
  ] as const)("a flip that still waits for a blow is off when %s", (_what, jump, name) => {
    const f = rising();
    f.show(0.05, {}, "punch-right");
    f.show(0.05, AGAIN, "punch-right");
    f.show(0.3, jump, name);
    expect(turned(f, 0.8, { grounded: false, climb: GOING_UP }).at(-1)).toBeCloseTo(0, 3);
  });

  it.each([
    ["landing", { grounded: true, climb: 0 }, "none"],
    ["a blow", {}, "punch-right"],
    ["a wave", {}, "push"],
    ["being pinned", {}, "pinned"],
    ["the feet beam", {}, "superman"],
  ] as const)("%s ends it early, by the shorter way (reading 15)", (_what, jump, name) => {
    for (const [seconds, whole] of [[0.15, 0], [0.35, 360]] as const) {
      const f = rising();
      const begun = turned(f, seconds, AGAIN).at(-1)!;
      expect(begun).toBeGreaterThan(10);
      expect(begun).toBeLessThan(350);
      expect(begun + turned(f, 0.15, jump, name).at(-1)!).toBeCloseTo(whole, 1);
      expect(f.tilt()).toBeCloseTo(0, 3);
    }
  });
});

describe("spec 008d criterion 15: the feet beam flies him", () => {
  it("shows the flight pose, and the falling pose when it stops in the air (reading 4)", () => {
    const f = shown();
    f.show(0.5, {}, "none", FULL_SPEED);
    f.show(0.3, { grounded: false, climb: GOING_UP }, "superman", FULL_SPEED);
    expect(f.turn()).toBeCloseTo(TURN.fly, 3);
    f.show(0.5, { climb: GOING_DOWN });
    expect(isFall(f.turn())).toBe(true);
  });

  it.each([["a long one", 0.5], ["one so short that he is not yet all in the flight pose", 0.05]])("keeps the falling pose after a beam that went up, until he jumps again: %s", (_what, seconds) => {
    const f = shown();
    f.show(0.5);
    f.show(seconds, { grounded: false, climb: GOING_UP }, "superman");
    f.show(0.4, { climb: GOING_UP / 2 });
    expect(isFall(f.turn())).toBe(true);
    f.show(1, { climb: GOING_UP, jumps: 1, airJumps: 1 });
    expect(isRise(f.turn())).toBe(true);
  });

  it("the jump after he landed from a beam rises as always", () => {
    const f = shown();
    f.show(0.5, { grounded: false, climb: GOING_UP }, "superman");
    f.show(0.5, { grounded: true, climb: 0 });
    f.show(0.5, { grounded: false, climb: GOING_UP }); // thrown up, so no jump of his own (reading 4)
    expect(isRise(f.turn())).toBe(true);
  });

  it("starts the beam between the tips of his feet, as he is drawn", () => {
    const { model, lower } = barWithBones();
    for (const [name, x] of [["LeftToesEnd", 0.1], ["RightToesEnd", -0.1]] as const) {
      const tip = new THREE.Bone();
      tip.name = name;
      tip.position.set(x, 0, 0);
      lower.add(tip);
    }
    const figure = new ModelFigure(withMoves(model, standInMoves()), STICKMAN_FIGURE);
    figure.place(CENTRE, 0, Math.PI / 2); // level flight along -z, so his feet are behind him
    const start = figure.feetBeamStart()!;
    expect(start.x).toBeCloseTo(CENTRE.x, 5);
    expect(start.y).toBeCloseTo(CENTRE.y, 5);
    expect(start.z).toBeCloseTo(CENTRE.z + STICKMAN_FIGURE.height / 2, 5);
  });
});
