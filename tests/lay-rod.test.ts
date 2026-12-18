import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { layRod } from "../src/render/kiView";

/** Spec 011 (reviewer's list item 14): the wave and the feet beam lay their rod between two points with one shared function. */
describe("spec 011: layRod lays a rod between two points", () => {
  it("puts the rod's middle halfway and its length axis along the line", () => {
    const rod = new THREE.Object3D();
    const from = new THREE.Vector3(1, 2, 3);
    const to = new THREE.Vector3(4, -2, 3);
    layRod(rod, from, to);
    expect(rod.position.toArray()).toEqual([2.5, 0, 3]);
    const along = new THREE.Vector3(0, 1, 0).applyQuaternion(rod.quaternion);
    const want = to.clone().sub(from).normalize();
    expect(along.distanceTo(want)).toBeLessThan(1e-9);
  });

  it("leaves the two points as they were", () => {
    const from = new THREE.Vector3(0, 0, 0);
    const to = new THREE.Vector3(0, 0, 5);
    layRod(new THREE.Object3D(), from, to);
    expect([from.toArray(), to.toArray()]).toEqual([
      [0, 0, 0],
      [0, 0, 5],
    ]);
  });
});
