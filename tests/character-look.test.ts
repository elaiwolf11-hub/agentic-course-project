import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { castFigureShadow, CHARACTER_LOOK, OutlineShell, wearCharacterLook } from "../src/render/characterLook";
import { ModelFigure, readySpiritWarrior } from "../src/render/modelFigure";
import { STICKMAN_FIGURE } from "../src/sim/figureSpec";

/** A box's corners are split like the model file's: 24 points on 8 spots, each side with its own light direction. */
function body(): THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> {
  const material = new THREE.MeshStandardMaterial({ color: 0x8899aa, map: new THREE.Texture() });
  return new THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>(new THREE.BoxGeometry(1, 2, 1), material);
}

function shellsOf(root: THREE.Object3D): OutlineShell[] {
  const shells: OutlineShell[] = [];
  root.traverse((o) => void (o instanceof OutlineShell && shells.push(o)));
  return shells;
}

/** The brightness the look gives to a light that is `towardsSun` (-1 away from the sun, 1 straight at it). */
function brightness(mesh: THREE.Mesh, towardsSun: number): number {
  const fade = (mesh.material as THREE.MeshToonMaterial).gradientMap!;
  const { data, width } = fade.image as { data: Uint8Array; width: number };
  return data[Math.min(width - 1, Math.floor((towardsSun * 0.5 + 0.5) * width))]!;
}

describe("spec 008c behaviour 1: soft light", () => {
  it("goes from shadow to full sun, never darker on the way and with no jump a player would see as an edge", () => {
    const mesh = body();
    wearCharacterLook(mesh);
    const steps = Array.from({ length: 201 }, (_, i) => brightness(mesh, i / 100 - 1));
    expect(steps[0]).toBe(CHARACTER_LOOK.shadow);
    expect(steps.at(-1)).toBe(CHARACTER_LOOK.lit);
    const rises = steps.slice(1).map((b, i) => b - steps[i]!);
    expect(Math.min(...rises)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...rises)).toBeLessThanOrEqual(5);
  });

  it("keeps the model's own colours", () => {
    const mesh = body();
    const file = mesh.material;
    wearCharacterLook(mesh);
    const worn = mesh.material as unknown as THREE.MeshToonMaterial;
    expect(worn.map).toBe(file.map);
    expect(worn.color.getHex()).toBe(file.color.getHex());
  });

  it("is drawn from the same sides as the model file says, so his ground shadow stays as in 008b", () => {
    for (const side of [THREE.DoubleSide, THREE.FrontSide]) {
      const mesh = body();
      mesh.material.side = side;
      wearCharacterLook(mesh);
      expect((mesh as THREE.Mesh<THREE.BufferGeometry, THREE.Material>).material.side).toBe(side);
    }
  });
});

describe("spec 008c behaviour 2: the thin line", () => {
  it("is one black shell on each part of the model, seen only from its inside", () => {
    const model = new THREE.Group().add(body(), body());
    wearCharacterLook(model);
    const shells = shellsOf(model);
    expect(shells.map((s) => s.parent)).toEqual(model.children);
    for (const { material } of shells) {
      expect(material.side).toBe(THREE.BackSide);
      expect(material.uniforms.thickness!.value).toBe(CHARACTER_LOOK.lineThickness);
      expect(material.uniforms.behind!.value).toBe(CHARACTER_LOOK.lineBehind);
      expect((material.uniforms.colour!.value as THREE.Color).getHex()).toBe(CHARACTER_LOOK.lineColour);
    }
  });

  it("has one direction per spot, pointing out, so the line has no gap where the file splits a corner", () => {
    const mesh = body();
    wearCharacterLook(mesh);
    const { position, normal } = shellsOf(mesh)[0]!.geometry.attributes;
    const atSpot = new Map<string, THREE.Vector3>();
    for (let i = 0; i < position!.count; i++) {
      const spot = new THREE.Vector3().fromBufferAttribute(position!, i);
      const direction = new THREE.Vector3().fromBufferAttribute(normal!, i);
      const key = spot.toArray().join();
      expect(direction.distanceTo(atSpot.get(key) ?? direction)).toBe(0);
      atSpot.set(key, direction);
      expect(direction.length()).toBeCloseTo(1, 5);
      for (const axis of ["x", "y", "z"] as const) expect(direction[axis] * spot[axis]).toBeGreaterThan(0);
    }
    expect(atSpot.size).toBe(8);
  });

  it("leaves the body itself as the file made it: the same points, triangles and light directions", () => {
    const mesh = body();
    const file = mesh.geometry;
    const before = Object.values(file.attributes).map((a) => Array.from(a.array));
    wearCharacterLook(mesh);
    expect(mesh.geometry).toBe(file);
    expect(Object.values(file.attributes).map((a) => Array.from(a.array))).toEqual(before);
  });
});

describe("spec 008c reading 1: one shared look that a model turns on for itself", () => {
  it("leaves everything else in the scene alone, also what comes later", () => {
    const scene = new THREE.Scene();
    const [early, model, late] = [body(), body(), body()];
    const others = [early.material, late.material];
    scene.add(early, model);
    wearCharacterLook(model);
    scene.add(late);
    expect([early.material, late.material]).toEqual(others);
    expect(shellsOf(scene).map((s) => s.parent)).toEqual([model]);
  });

  it("Spirit Warrior's loaded model wears it; a model that does not ask for it has none", () => {
    expect(shellsOf(readySpiritWarrior(new THREE.Group().add(body())))).toHaveLength(1);
    expect(shellsOf(new ModelFigure(body(), STICKMAN_FIGURE).root)).toHaveLength(0);
  });

  it("a model without its colours still counts as a failed load (008b reading 8)", () => {
    const plain = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial());
    expect(() => readySpiritWarrior(plain)).toThrow(/colour/);
  });
});

describe("spec 008c reading 8: the line is not part of his size or his shadow", () => {
  it("keeps the figure's size, and only the body casts a shadow", () => {
    const size = (m: THREE.Object3D): number[] => {
      const { root } = new ModelFigure(m, STICKMAN_FIGURE);
      root.updateMatrixWorld(true);
      return new THREE.Box3().setFromObject(root, true).getSize(new THREE.Vector3()).toArray();
    };
    expect(size(wearCharacterLook(body()))).toEqual(size(body()));
    const mesh = body();
    const { root } = new ModelFigure(wearCharacterLook(mesh), STICKMAN_FIGURE);
    expect(mesh.castShadow).toBe(true);
    expect(shellsOf(root).map((s) => s.castShadow)).toEqual([false]);
  });

  it("one shared rule turns on any figure's shadow and leaves its line out (spec 011, reviewer's list item 2)", () => {
    const mesh = body();
    const figure = new THREE.Group().add(wearCharacterLook(mesh));
    castFigureShadow(figure);
    expect(mesh.castShadow).toBe(true);
    expect(shellsOf(figure).map((s) => s.castShadow)).toEqual([false]);
  });
});
