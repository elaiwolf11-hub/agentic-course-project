import * as THREE from "three";

export interface BarWithBones {
  /** The loaded file's scene: the body and, next to it, its bones. */
  readonly model: THREE.Group;
  readonly body: THREE.SkinnedMesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  /** `Hips` at the feet and `Chest` halfway up. */
  readonly lower: THREE.Bone;
  readonly upper: THREE.Bone;
}

/** A bar of 2 m on two bones: the upper half goes with `Chest`, the lower half with `Hips`. */
export function barWithBones(): BarWithBones {
  const shape = new THREE.BoxGeometry(0.4, 2, 0.4, 1, 2, 1).translate(0, 1, 0);
  const heights = Array.from({ length: shape.getAttribute("position").count }, (_, i) => shape.getAttribute("position").getY(i));
  shape.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(heights.flatMap((y) => [y > 1 ? 1 : 0, 0, 0, 0]), 4));
  shape.setAttribute("skinWeight", new THREE.Float32BufferAttribute(heights.flatMap(() => [1, 0, 0, 0]), 4));
  const body = new THREE.SkinnedMesh(shape, new THREE.MeshStandardMaterial({ map: new THREE.Texture() }));
  const [lower, upper] = [new THREE.Bone(), new THREE.Bone()];
  lower.name = "Hips";
  upper.name = "Chest";
  upper.position.y = 1;
  lower.add(upper);
  const model = new THREE.Group().add(body, lower);
  model.updateMatrixWorld(true);
  body.bind(new THREE.Skeleton([lower, upper]), new THREE.Matrix4());
  return { model, body, lower, upper };
}
