/** Spec 014 behaviour 2 and criterion 8: the hover pose and the flat (fast) pose, and a blend between them. */
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { ON_GROUND, type FlightLook } from "../src/render/figure";
import { ModelFigure, withMoves } from "../src/render/modelFigure";
import type { CharacterMoveName } from "../src/sim/characterMove";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";
import { FLIGHT_BLEND_SECONDS, FLIGHT_TURN_RATE, HOVER_LEAN, flightLean, flightPoseTarget, nextTilt } from "../src/render/flightPose";
import { barWithBones } from "./bodyWithBones";
import { standInMoves, TURN } from "./standInMoves";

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

describe("spec 014: the poses of Flight", () => {
  it("slow Flight shows the hover pose", () => {
    const f = figureInFlight();
    f.show(1, "slow");
    expect(f.turn()).toBeCloseTo(TURN.fly, 5);
  });

  it("fast Flight shows the flat pose", () => {
    const f = figureInFlight();
    f.show(1, "fast");
    expect(f.turn()).toBeCloseTo(TURN.dive, 5);
  });

  it("from the hover to the flat pose is a blend over about 0.3 s, never a jump cut", () => {
    const f = figureInFlight();
    f.show(1, "slow");
    f.show(FLIGHT_BLEND_SECONDS / 2, "fast");
    expect(f.turn()).toBeGreaterThan(TURN.fly + 0.2);
    expect(f.turn()).toBeLessThan(TURN.dive - 0.2);
    f.show(FLIGHT_BLEND_SECONDS, "fast");
    expect(f.turn()).toBeCloseTo(TURN.dive, 5);
    f.show(FLIGHT_BLEND_SECONDS / 2, "slow");
    expect(f.turn()).toBeLessThan(TURN.dive - 0.2);
    expect(f.turn()).toBeGreaterThan(TURN.fly + 0.2);
  });

  it("a feet beam that ends in Flight goes back to the hover, not to the falling pose", () => {
    const f = figureInFlight();
    f.show(0.5, "slow", "superman");
    f.show(1, "slow");
    expect(f.turn()).toBeCloseTo(TURN.fly, 5);
  });

  it("out of Flight in the air he takes the air poses again", () => {
    const f = figureInFlight();
    f.show(1, "slow");
    f.show(1, "off");
    expect(f.turn()).not.toBeCloseTo(TURN.fly, 2);
  });
});

describe("spec 014: the figure's lean in Flight", () => {
  it("leans slightly forward in the hover and lies flat in fast Flight", () => {
    expect(flightLean(false)).toBe(HOVER_LEAN);
    expect(HOVER_LEAN).toBeGreaterThan(0);
    expect(HOVER_LEAN).toBeLessThan(0.4);
    expect(flightLean(true)).toBeCloseTo(Math.PI / 2, 9);
  });

  it("turns from the hover lean to flat over the blend time, not at once", () => {
    const half = nextTilt(HOVER_LEAN, Math.PI / 2, FLIGHT_BLEND_SECONDS / 2, FLIGHT_TURN_RATE);
    expect(half).toBeGreaterThan(HOVER_LEAN);
    expect(half).toBeLessThan(Math.PI / 2);
    expect(nextTilt(0, Math.PI / 2, FLIGHT_BLEND_SECONDS, FLIGHT_TURN_RATE)).toBeCloseTo(Math.PI / 2, 9);
  });
});

describe("spec 014: which lean the figure turns to", () => {
  const UP = { x: 0, y: 1, z: 0 };
  it("the feet beam's lean wins while the beam fires, at the beam's own turn rate", () => {
    const pose = flightPoseTarget(UP, true, true);
    expect(pose.target).toBe(0);
    expect(pose.rate).toBeUndefined();
  });

  it("in Flight: the hover or the flat lean, at the blend's rate", () => {
    expect(flightPoseTarget(null, true, false)).toEqual({ target: HOVER_LEAN, rate: FLIGHT_TURN_RATE });
    expect(flightPoseTarget(null, true, true)).toEqual({ target: Math.PI / 2, rate: FLIGHT_TURN_RATE });
  });

  it("out of Flight: upright, as before spec 014", () => {
    expect(flightPoseTarget(null, false, false)).toEqual({ target: 0, rate: undefined });
  });
});
