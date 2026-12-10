import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { createStickman, poseCrouch, posePressed, poseSuperman, poseWalk, PRESSED_SQUASH } from "../src/render/stickman";

const HEIGHT = 2;

function box(figure: ReturnType<typeof createStickman>): THREE.Box3 {
  figure.group.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(figure.group);
}

describe("the leap poses (spec 005 items 4 and 9)", () => {
  it("the crouch lowers the head and keeps the feet on the ground", () => {
    const figure = createStickman(HEIGHT, 0xffffff);
    poseWalk(figure, 0, 0);
    const standing = box(figure);
    poseCrouch(figure, 1, HEIGHT);
    const crouched = box(figure);
    expect(crouched.min.y).toBeCloseTo(standing.min.y, 1);
    expect(crouched.max.y).toBeLessThan(standing.max.y - 0.3);
  });

  it("pressed down: the head drops by the squash, the feet stay, the arms spread", () => {
    const figure = createStickman(HEIGHT, 0xffffff);
    poseWalk(figure, 0, 0);
    const standing = box(figure);
    posePressed(figure, HEIGHT);
    const pressed = box(figure);
    expect(pressed.min.y).toBeCloseTo(standing.min.y, 1);
    expect(pressed.max.y).toBeLessThan(standing.max.y - (1 - PRESSED_SQUASH) * HEIGHT * 0.8);
    expect(pressed.max.x - pressed.min.x).toBeGreaterThan(standing.max.x - standing.min.x);
  });

  it("the next walk pose stands it back up", () => {
    const figure = createStickman(HEIGHT, 0xffffff);
    posePressed(figure, HEIGHT);
    figure.group.position.set(0, 0, 0);
    poseWalk(figure, 0, 0);
    expect(figure.group.scale.toArray()).toEqual([1, 1, 1]);
    expect(figure.leftArm.rotation.z).toBe(0);
    expect(figure.rightArm.rotation.z).toBe(0);
  });
});

describe("figure shadows (spec 006a item 4)", () => {
  it("every part of a stickman casts a ground shadow, so the Brute does too", () => {
    const figure = createStickman(HEIGHT, 0xffffff);
    const meshes: THREE.Mesh[] = [];
    figure.group.traverse((o) => {
      if (o instanceof THREE.Mesh) meshes.push(o);
    });
    expect(meshes.length).toBeGreaterThan(0);
    expect(meshes.filter((m) => !m.castShadow)).toEqual([]);
  });
});

describe("the flying pose (spec 007d v6, ruling L1)", () => {
  it("superman: legs straight and together, both arms stretched past the head, whatever the walk swing was", () => {
    const figure = createStickman(HEIGHT, 0xffffff);
    poseWalk(figure, 0, 0);
    const standing = box(figure);
    poseWalk(figure, Math.PI / 2, 1);
    poseSuperman(figure);
    expect(figure.leftLeg.rotation.x).toBe(0);
    expect(figure.rightLeg.rotation.x).toBe(0);
    expect(figure.leftArm.rotation.x).toBeCloseTo(Math.PI);
    expect(figure.rightArm.rotation.x).toBeCloseTo(Math.PI);
    const flying = box(figure);
    expect(flying.max.y).toBeGreaterThan(standing.max.y + 0.3); // the hands reach past the head
    expect(flying.min.y).toBeCloseTo(standing.min.y, 1);
  });
});
