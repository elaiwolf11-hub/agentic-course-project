/** Spec 014 v3 behaviour 2 and criterion 8: Flight is casual: idle moves while hovering, a slow and a fast pose while moving. */
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { ON_GROUND, type FlightLook } from "../src/render/figure";
import { ModelFigure, withMoves } from "../src/render/modelFigure";
import type { CharacterMoveName } from "../src/sim/characterMove";
import { MOVING_SPEED } from "../src/sim/config";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";
import {
  FAST_FLIGHT_LEAN,
  FLIGHT_BLEND_SECONDS,
  FLIGHT_TURN_RATE,
  SLOW_FLIGHT_LEAN,
  flightLean,
  flightPoseTarget,
  lookOfFlight,
  nextTilt,
} from "../src/render/flightPose";
import { barWithBones } from "./bodyWithBones";
import { STANCE_TURN, standInMoves, TURN } from "./standInMoves";

const FRAME = 1 / 60;

function figureInFlight() {
  const { model, upper } = barWithBones();
  const figure = new ModelFigure(withMoves(model, standInMoves()), STICKMAN_FIGURE);
  return {
    turn: () => new THREE.Euler().setFromQuaternion(upper.quaternion).x,
    show: (seconds: number, flight: FlightLook, name: CharacterMoveName = "none") => {
      for (let i = 0; i < Math.round(seconds / FRAME); i++) {
        figure.place({ x: 0, y: 5, z: 0 }, 0, 0);
        figure.show({ name, progress: null }, 0, FRAME, { ...ON_GROUND, grounded: false, flight });
      }
    },
  };
}

describe("spec 014 v3: the looks of Flight", () => {
  it("hovering, he plays his own idle moves: standing, then his fighting stance", () => {
    const f = figureInFlight();
    f.show(1, "hover");
    expect(f.turn()).toBeCloseTo(TURN.stand, 5);
    f.show(3, "hover");
    expect(f.turn()).toBeLessThan(STANCE_TURN + 0.01);
  });

  it("moving in slow Flight shows the slow flying pose", () => {
    const f = figureInFlight();
    f.show(1, "slow");
    expect(f.turn()).toBeCloseTo(TURN["fly-slow"], 5);
  });

  it("fast Flight shows the fast flying pose", () => {
    const f = figureInFlight();
    f.show(1, "fast");
    expect(f.turn()).toBeCloseTo(TURN["fly-fast"], 5);
  });

  it("each change is a blend over about 0.3 s, never a jump cut", () => {
    const f = figureInFlight();
    f.show(1, "hover");
    f.show(FLIGHT_BLEND_SECONDS / 2, "slow");
    expect(f.turn()).toBeGreaterThan(TURN.stand + 0.2);
    expect(f.turn()).toBeLessThan(TURN["fly-slow"] - 0.2);
    f.show(FLIGHT_BLEND_SECONDS, "slow");
    f.show(FLIGHT_BLEND_SECONDS / 2, "fast");
    expect(f.turn()).toBeGreaterThan(TURN["fly-slow"] + 0.05);
    expect(f.turn()).toBeLessThan(TURN["fly-fast"] - 0.05);
    f.show(FLIGHT_BLEND_SECONDS, "fast");
    expect(f.turn()).toBeCloseTo(TURN["fly-fast"], 5);
  });

  it("a feet beam that ends in Flight goes back to Flight's looks, not to the falling pose", () => {
    const f = figureInFlight();
    f.show(0.5, "hover", "superman");
    f.show(1, "slow");
    expect(f.turn()).toBeCloseTo(TURN["fly-slow"], 5);
    f.show(0.5, "hover", "superman");
    f.show(1, "hover");
    expect(f.turn()).toBeCloseTo(TURN.stand, 5); // hovering again: his idle move, not the fall
  });

  it("out of Flight in the air he takes the air poses again", () => {
    const f = figureInFlight();
    f.show(1, "slow");
    f.show(1, "off");
    expect(f.turn()).not.toBeCloseTo(TURN["fly-slow"], 2);
    expect(f.turn()).not.toBeCloseTo(TURN.stand, 2);
  });
});

describe("spec 014 v3: which look, and the figure's lean", () => {
  it("hover with no level speed, slow while he moves, fast with Shift", () => {
    expect(lookOfFlight({ inFlight: false, flightFast: false }, 10)).toBe("off");
    expect(lookOfFlight({ inFlight: true, flightFast: false }, 0)).toBe("hover");
    expect(lookOfFlight({ inFlight: true, flightFast: false }, MOVING_SPEED + 1)).toBe("slow");
    expect(lookOfFlight({ inFlight: true, flightFast: true }, MOVING_SPEED + 1)).toBe("fast");
  });

  it("upright in the hover, leaning into the flight when slow, nearly flat when fast", () => {
    expect(flightLean("hover")).toBe(0);
    expect(flightLean("slow")).toBe(SLOW_FLIGHT_LEAN);
    expect(flightLean("fast")).toBe(FAST_FLIGHT_LEAN);
    expect(SLOW_FLIGHT_LEAN).toBeGreaterThan(0.3);
    expect(FAST_FLIGHT_LEAN).toBeGreaterThan(SLOW_FLIGHT_LEAN);
    expect(FAST_FLIGHT_LEAN).toBeLessThanOrEqual(Math.PI / 2);
  });

  it("turns between leans over the blend time, not at once", () => {
    const half = nextTilt(SLOW_FLIGHT_LEAN, FAST_FLIGHT_LEAN, FLIGHT_BLEND_SECONDS / 4, FLIGHT_TURN_RATE);
    expect(half).toBeGreaterThan(SLOW_FLIGHT_LEAN);
    expect(half).toBeLessThan(FAST_FLIGHT_LEAN);
    expect(nextTilt(0, Math.PI / 2, FLIGHT_BLEND_SECONDS, FLIGHT_TURN_RATE)).toBeCloseTo(Math.PI / 2, 9);
  });

  it("the feet beam's lean wins while it fires; out of Flight he is upright, as before", () => {
    expect(flightPoseTarget({ x: 0, y: 1, z: 0 }, "fast")).toEqual({ target: 0, rate: undefined });
    expect(flightPoseTarget(null, "slow")).toEqual({ target: SLOW_FLIGHT_LEAN, rate: FLIGHT_TURN_RATE });
    expect(flightPoseTarget(null, "off")).toEqual({ target: 0, rate: undefined });
  });
});
