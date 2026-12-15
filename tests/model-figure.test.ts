import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { ModelFigure, modelInPlaceOf, showsRodinModel, withColours } from "../src/render/modelFigure";
import { createStickman, posePressed, poseWalk } from "../src/render/stickman";
import { StickmanFigure } from "../src/render/stickmanFigure";
import { SPIRIT_WARRIOR, TEST_CHARACTER } from "../src/sim/characters";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";

const CENTRE = { x: 1, y: 2, z: 3 };
const HALF = STICKMAN_FIGURE.height / 2;

/** A stand-in body like Rodin's file: feet at y = 0, 1.9 m tall, with a "face" block on its +z side. */
function standIn(): THREE.Object3D {
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.9, 0.4), new THREE.MeshStandardMaterial());
  body.position.y = 0.95;
  const face = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.02), new THREE.MeshStandardMaterial());
  face.name = "face";
  face.position.set(0, 1.7, 0.2);
  return new THREE.Group().add(body, face);
}

function boxOf(root: THREE.Object3D): THREE.Box3 {
  root.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(root, true);
}

function stickman(): StickmanFigure {
  return new StickmanFigure(createStickman(STICKMAN_FIGURE.height, 0xffffff), STICKMAN_FIGURE);
}

describe("spec 008d criterion 20: the plain link opens the model", () => {
  it.each(["", "?debug=1", "?model=rodin", "?model=other", "?model="])("shows the model for %j", (search) => {
    expect(showsRodinModel(search, SPIRIT_WARRIOR)).toBe(true);
  });

  it.each(["?model=stickman", "?debug=1&model=stickman"])("shows the Stickman for %j", (search) => {
    expect(showsRodinModel(search, SPIRIT_WARRIOR)).toBe(false);
  });

  it.each(["?character=test", "?character=test&model=rodin"])("never shows the model for the Test Character: %j", (search) => {
    expect(showsRodinModel(search, TEST_CHARACTER)).toBe(false);
  });
});

describe("spec 008b behaviour 1: the model as a figure", () => {
  it("is 1.8 m tall with its feet where the stickman's feet are", () => {
    const figure = new ModelFigure(standIn(), STICKMAN_FIGURE);
    figure.place(CENTRE, 0, 0);
    figure.show({ name: "none", progress: null });
    const box = boxOf(figure.root);
    expect(box.min.y).toBeCloseTo(CENTRE.y - HALF, 5);
    expect(box.max.y).toBeCloseTo(CENTRE.y + HALF, 5);
  });

  it("faces the way the stickman's visor faces (-z at heading 0) and turns with the heading", () => {
    const figure = new ModelFigure(standIn(), STICKMAN_FIGURE);
    const faceAt = (heading: number): THREE.Vector3 => {
      figure.place({ x: 0, y: 0, z: 0 }, heading, 0);
      figure.root.updateMatrixWorld(true);
      return figure.root.getObjectByName("face")!.getWorldPosition(new THREE.Vector3());
    };
    expect(faceAt(0).z).toBeLessThan(-0.1);
    expect(faceAt(Math.PI / 2).x).toBeLessThan(-0.1);
  });

  it("leans head first along the flight, like the stickman", () => {
    const figure = new ModelFigure(standIn(), STICKMAN_FIGURE);
    figure.place({ x: 0, y: 0, z: 0 }, 0, Math.PI / 2);
    figure.root.updateMatrixWorld(true);
    expect(figure.root.getObjectByName("face")!.getWorldPosition(new THREE.Vector3()).z).toBeLessThan(-0.5);
  });

  it("squashes when pinned exactly as the stickman's body does, and stands up again after", () => {
    const figure = new ModelFigure(standIn(), STICKMAN_FIGURE);
    const st = createStickman(STICKMAN_FIGURE.height, 0xffffff);
    st.group.position.set(CENTRE.x, CENTRE.y, CENTRE.z);
    poseWalk(st, 0, 0);
    posePressed(st, STICKMAN_FIGURE.height);
    figure.place(CENTRE, 0, 0);
    figure.show({ name: "pinned", progress: null });
    expect(figure.root.scale.toArray()).toEqual(st.group.scale.toArray());
    expect(figure.root.position.toArray()).toEqual(st.group.position.toArray());
    figure.place(CENTRE, 0, 0);
    figure.show({ name: "none", progress: null });
    expect(figure.root.scale.toArray()).toEqual([1, 1, 1]);
  });

  it("casts a shadow and keeps the stickman's hand point", () => {
    const figure = new ModelFigure(standIn(), STICKMAN_FIGURE);
    figure.root.traverse((o) => {
      if (o instanceof THREE.Mesh) expect(o.castShadow).toBe(true);
    });
    expect(figure.spec.handHeight).toBe(STICKMAN_FIGURE.handHeight);
  });
});

describe("spec 008b behaviour 4: the game waits for its fighter", () => {
  it("a loaded model takes the stickman's place in the scene", async () => {
    const scene = new THREE.Scene();
    const old = stickman();
    scene.add(old.root);
    const figure = await modelInPlaceOf(scene, old, () => Promise.resolve(standIn()));
    expect(figure).toBeInstanceOf(ModelFigure);
    expect(scene.children).toEqual([figure.root]);
  });

  it.each([
    ["missing", () => Promise.reject(new Error("404"))],
    ["empty", () => Promise.resolve(new THREE.Group())],
  ])("a %s file is tried 4 times, then fails instead of giving the stickman", async (_name, load) => {
    vi.useFakeTimers();
    const attempt = vi.fn(load);
    const result = modelInPlaceOf(new THREE.Scene(), stickman(), attempt).catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(await result).toBeInstanceOf(Error);
    expect(attempt).toHaveBeenCalledTimes(4);
    vi.useRealTimers();
  });
});

describe("spec 008b reading 8: a model without its colours counts as a failed load", () => {
  it("rejects a body whose texture did not load, and passes one that has it", () => {
    expect(() => withColours(standIn())).toThrow(/colour/);
    const body = new THREE.MeshStandardMaterial({ map: new THREE.Texture() });
    const model = new THREE.Group().add(new THREE.Mesh(new THREE.BoxGeometry(), body));
    expect(withColours(model)).toBe(model);
  });
});
