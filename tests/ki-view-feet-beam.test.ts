/** Spec 008d criterion 15: where the feet beam is drawn. Where it hits is not decided here. */
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { KiView } from "../src/render/kiView";
import { getMoveStats } from "../src/sim/spiritConfig";

const FEET_BEAM_STATS = getMoveStats("feetBeam");

const BEAM = { from: { x: 0, y: 1, z: 0 }, to: { x: 0, y: 1, z: 10 } } as Parameters<KiView["showFeetBeam"]>[0];

function drawn(): { readonly view: KiView; readonly rod: THREE.Mesh } {
  const scene = new THREE.Scene();
  const view = new KiView(scene, null);
  return { view, rod: scene.children[0] as THREE.Mesh };
}

/** The middle and the radius of the rod's end that is nearest to `z`. */
function endAt(rod: THREE.Mesh, z: number): { readonly middle: THREE.Vector3; readonly radius: number } {
  rod.updateMatrixWorld(true);
  const points = rod.geometry.getAttribute("position");
  const all = Array.from({ length: points.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(points, i).applyMatrix4(rod.matrixWorld));
  const nearest = Math.min(...all.map((p) => Math.abs(p.z - z)));
  const box = new THREE.Box3().setFromPoints(all.filter((p) => Math.abs(p.z - z) < nearest + 0.01));
  return { middle: box.getCenter(new THREE.Vector3()), radius: box.getSize(new THREE.Vector3()).x / 2 };
}

describe("spec 008d: the drawing of the feet beam", () => {
  it("leaves the feet it is told, about as wide as two feet, and ends where the beam ends at full width", () => {
    const { view, rod } = drawn();
    view.showFeetBeam(BEAM);
    view.drawFeetBeam({ x: 0, y: 2, z: -1 });
    expect(rod.visible).toBe(true);
    const start = endAt(rod, -1);
    expect(start.middle.distanceTo(new THREE.Vector3(0, 2, -1))).toBeLessThan(0.03);
    expect(start.radius).toBeCloseTo(0.15, 2);
    const end = endAt(rod, 10);
    expect(end.middle.distanceTo(new THREE.Vector3(0, 1, 10))).toBeLessThan(0.05);
    expect(end.radius).toBeCloseTo(FEET_BEAM_STATS.radius, 2);
  });

  it("without told feet it is drawn as before 008d: along its hits, with one width", () => {
    const { view, rod } = drawn();
    view.showFeetBeam(BEAM);
    view.drawFeetBeam(null);
    for (const z of [0, 10]) {
      const end = endAt(rod, z);
      expect(end.middle.distanceTo(new THREE.Vector3(0, 1, z))).toBeLessThan(0.01);
      expect(end.radius).toBeCloseTo(FEET_BEAM_STATS.radius, 2);
    }
  });

  it("is hidden when it does not fire", () => {
    const { view, rod } = drawn();
    view.showFeetBeam(BEAM);
    view.drawFeetBeam(null);
    view.showFeetBeam(null);
    view.drawFeetBeam(null);
    expect(rod.visible).toBe(false);
  });
});
