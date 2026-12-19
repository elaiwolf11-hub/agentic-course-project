/** Spec 014 v4 reading 10: a plain figure, or a model without the bones Flight's looks need, plays its idle moves and leans. */
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { ON_GROUND, type BodyState } from "../src/render/figure";
import { FAST_FLIGHT_LEAN, FLIGHT_TURN_RATE, REGULAR_FLIGHT_LEAN, flightPoseTarget, lookOfFlight, nextTilt } from "../src/render/flightPose";
import { ModelFigure, withMoves } from "../src/render/modelFigure";
import type { CharacterMoveName } from "../src/sim/characterMove";
import { MOVING_SPEED } from "../src/sim/config";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";
import { barWithBones } from "./bodyWithBones";
import { STANCE_TURN, standInMoves, TURN } from "./standInMoves";

const FRAME = 1 / 60;
const IN_AIR: BodyState = { ...ON_GROUND, grounded: false };
const IN_FLIGHT: BodyState = { ...IN_AIR, flight: { velocity: { x: 0, y: 0, z: -15 }, fast: false } };

function barInFlight() {
  const { model, upper } = barWithBones();
  const figure = new ModelFigure(withMoves(model, standInMoves()), STICKMAN_FIGURE);
  return {
    figure,
    turn: () => new THREE.Euler().setFromQuaternion(upper.quaternion).x,
    show: (seconds: number, body: BodyState, name: CharacterMoveName = "none") => {
      for (let i = 0; i < Math.round(seconds / FRAME); i++) {
        figure.place({ x: 0, y: 5, z: 0 }, 0, 0);
        figure.show({ name, progress: null }, 0, FRAME, body);
      }
    },
  };
}

describe("spec 014 v4: a model without the bones of Flight's looks", () => {
  it("plays his idle moves in Flight: standing, then his fighting stance", () => {
    const f = barInFlight();
    f.show(1, IN_FLIGHT);
    expect(f.turn()).toBeCloseTo(TURN.stand, 5);
    f.show(3, IN_FLIGHT);
    expect(f.turn()).toBeLessThan(STANCE_TURN + 0.01);
  });

  it("a feet beam that ends in Flight goes back to the idle moves, not to the falling pose", () => {
    const f = barInFlight();
    f.show(0.5, IN_FLIGHT, "superman");
    f.show(1, IN_FLIGHT);
    expect(f.turn()).toBeCloseTo(TURN.stand, 5);
  });

  it("out of Flight in the air he takes the air poses again", () => {
    const f = barInFlight();
    f.show(1, IN_FLIGHT);
    f.show(1, IN_AIR);
    expect(f.turn()).not.toBeCloseTo(TURN.stand, 2);
  });

  it("leaves his lean to the game", () => {
    expect(barInFlight().figure.leansInFlight).toBe(false);
  });
});

describe("spec 014 v4: the plain lean", () => {
  it("hover with no level speed, regular while he moves, fast with Shift", () => {
    expect(lookOfFlight({ inFlight: false, flightFast: false }, 10)).toBe("off");
    expect(lookOfFlight({ inFlight: true, flightFast: false }, 0)).toBe("hover");
    expect(lookOfFlight({ inFlight: true, flightFast: false }, MOVING_SPEED + 1)).toBe("regular");
    expect(lookOfFlight({ inFlight: true, flightFast: true }, MOVING_SPEED + 1)).toBe("fast");
  });

  it("only Shift with Space or X, or Shift against a wall, does not lay him flat (reading 9)", () => {
    expect(lookOfFlight({ inFlight: true, flightFast: true }, 0)).toBe("hover");
  });

  it("the feet beam's lean wins while it fires; out of Flight he is upright, as before", () => {
    expect(flightPoseTarget({ x: 0, y: 1, z: 0 }, "fast")).toEqual({ target: 0, rate: undefined });
    expect(flightPoseTarget(null, "hover")).toEqual({ target: 0, rate: FLIGHT_TURN_RATE });
    expect(flightPoseTarget(null, "regular")).toEqual({ target: REGULAR_FLIGHT_LEAN, rate: FLIGHT_TURN_RATE });
    expect(flightPoseTarget(null, "fast")).toEqual({ target: FAST_FLIGHT_LEAN, rate: FLIGHT_TURN_RATE });
    expect(flightPoseTarget(null, "off")).toEqual({ target: 0, rate: undefined });
  });

  it("passes from one lean to the other over a moment, not at once", () => {
    const soon = nextTilt(REGULAR_FLIGHT_LEAN, FAST_FLIGHT_LEAN, FRAME, FLIGHT_TURN_RATE);
    expect(soon).toBeGreaterThan(REGULAR_FLIGHT_LEAN);
    expect(soon).toBeLessThan(FAST_FLIGHT_LEAN);
  });
});
