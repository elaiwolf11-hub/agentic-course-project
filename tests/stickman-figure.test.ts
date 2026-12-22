import { describe, expect, it } from "vitest";
import { StickmanFigure } from "../src/render/stickmanFigure";
import { createStickman, PRESSED_SQUASH } from "../src/render/stickman";
import type { CharacterMove } from "../src/sim/characterMove";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";
import { RUN_SPEED } from "../src/sim/config";
import { getMoveStats } from "../src/sim/spiritConfig";

const NONE: CharacterMove = { name: "none", progress: null };
const FRAME = 1 / 60;
const CENTRE = { x: 1, y: 2, z: 3 };

function figure(): StickmanFigure {
  return new StickmanFigure(createStickman(STICKMAN_FIGURE.height, 0xffffff), STICKMAN_FIGURE);
}

describe("spec 008a behaviour 1: the stickman behind the figure interface", () => {
  it("place puts the body's centre, heading and lean on the figure (heading first, then the lean)", () => {
    const f = figure();
    f.place(CENTRE, 0.5, 0.3);
    expect(f.root.position.toArray()).toEqual([1, 2, 3]);
    expect(f.root.rotation.order).toBe("YXZ");
    expect(f.root.rotation.y).toBe(0.5);
    expect(f.root.rotation.x).toBeCloseTo(-0.3);
    expect(f.spec.handHeight).toBe(0.4);
  });

  it("each move shows the 007d pose", () => {
    const f = figure();
    const st = f.stickman;
    const show = (move: CharacterMove): void => {
      f.place(CENTRE, 0, 0);
      f.show(move, 0, FRAME);
    };
    show({ name: "punch-right", progress: 0.2 });
    expect(st.rightArm.rotation.x).toBeCloseTo(Math.PI / 2);
    expect(st.leftArm.rotation.x).toBeCloseTo(0);
    show({ name: "punch-left", progress: 0.2 });
    expect(st.leftArm.rotation.x).toBeCloseTo(Math.PI / 2);
    expect(st.rightArm.rotation.x).toBeCloseTo(0);
    const { lands, guard } = getMoveStats("elbow"); // spec 015a reading 15: a strike shows as it lands
    show({ name: "elbow", progress: (lands + 0.05) / guard });
    expect(st.rightArm.rotation.x).toBeCloseTo(Math.PI / 2);
    expect(st.leftArm.rotation.x).toBeCloseTo(0);
    show({ name: "elbow", progress: 0 });
    expect(st.rightArm.rotation.x).toBeCloseTo(0);
    show({ name: "push", progress: 0.5 });
    expect([st.leftArm.rotation.x, st.rightArm.rotation.x]).toEqual([Math.PI / 2, Math.PI / 2]);
    show({ name: "superman", progress: null });
    expect([st.leftArm.rotation.x, st.rightArm.rotation.x]).toEqual([Math.PI, Math.PI]);
    show({ name: "pinned", progress: null });
    expect(f.root.scale.y).toBeCloseTo(PRESSED_SQUASH);
    expect(f.root.position.y).toBeLessThan(CENTRE.y);
    show(NONE);
    expect(f.root.scale.y).toBe(1);
    expect(f.root.position.y).toBe(CENTRE.y);
  });

  it("the walk swing follows the ground speed and stops in the superman flight", () => {
    const f = figure();
    const st = f.stickman;
    f.show(NONE, RUN_SPEED, 0.1);
    const swinging = st.leftLeg.rotation.x;
    expect(Math.abs(swinging)).toBeGreaterThan(0.01);
    f.show({ name: "superman", progress: null }, RUN_SPEED * 5, 0.1);
    expect(st.leftLeg.rotation.x).toBe(0);
    f.show(NONE, RUN_SPEED, 0);
    expect(st.leftLeg.rotation.x).toBeCloseTo(swinging); // the phase did not move during the flight
  });
});
