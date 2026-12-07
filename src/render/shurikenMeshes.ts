/** Spec 006 item 14 on screen: each shuriken in flight as a small spinning four-point star. */
import * as THREE from "three";
import type { ShurikenState } from "../sim/enemies/shuriken";

const STAR_SIZE = 0.35;
const STAR_THICKNESS = 0.03;
const STAR_COLOR = 0xc9ced6;
const SPIN_PER_SECOND = 25;

export class ShurikenMeshes {
  private readonly meshes = new Map<number, THREE.Mesh>();
  private readonly geometry = new THREE.BoxGeometry(STAR_SIZE, STAR_THICKNESS, STAR_SIZE * 0.25);
  private readonly material = new THREE.MeshStandardMaterial({ color: STAR_COLOR, metalness: 0.6, roughness: 0.3 });
  private spin = 0;

  constructor(private readonly scene: THREE.Scene) {}

  /** Shows exactly the shurikens in flight now; ones that stopped disappear. */
  show(shurikens: readonly ShurikenState[], dt: number): void {
    this.spin += SPIN_PER_SECOND * dt;
    const alive = new Set<number>();
    for (const s of shurikens) {
      alive.add(s.id);
      const mesh = this.meshes.get(s.id) ?? this.add(s.id);
      mesh.position.set(s.position.x, s.position.y, s.position.z);
      mesh.rotation.set(0, this.spin, 0);
    }
    for (const [id, mesh] of this.meshes) {
      if (alive.has(id)) continue;
      this.scene.remove(mesh);
      this.meshes.delete(id);
    }
  }

  private add(id: number): THREE.Mesh {
    const mesh = new THREE.Mesh(this.geometry, this.material);
    // A second bar across the first makes the four points of the star.
    const cross = new THREE.Mesh(this.geometry, this.material);
    cross.rotation.y = Math.PI / 2;
    mesh.add(cross);
    this.scene.add(mesh);
    this.meshes.set(id, mesh);
    return mesh;
  }
}
