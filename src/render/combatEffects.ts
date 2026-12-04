/** Spec 004 items 2 and 15: the slash crescents in flight, landing shockwave rings, hit flashes and camera shake. */
import * as THREE from "three";
import type { SlashState, Vec3 } from "../sim/attacks";
import { BRUTE, BRUTE_TUNING } from "../sim/enemies/bruteTuning";

const CRESCENT_RADIUS = 0.6;
const CRESCENT_TUBE = 0.06;
const CRESCENT_ARC = Math.PI * 0.9;
const CRESCENT_COLOR = 0xbfefff;
const RING_COLOR = 0xffd27a;
const RING_SECONDS = 0.45;
const RING_LIFT = 0.05;
const FLASH_COLOR = 0xffffff;
const FLASH_SECONDS = 0.15;
const FLASH_RADIUS = 0.35;
/** Largest camera offset in metres at full shake, and how fast the shake dies down (per second). */
const SHAKE_METRES = 0.35;
const SHAKE_DECAY = 3;

interface Fading {
  readonly mesh: THREE.Mesh;
  age: number;
  readonly seconds: number;
}

export class CombatEffects {
  private readonly crescents: THREE.Mesh[] = [];
  private readonly crescentGeometry = new THREE.TorusGeometry(CRESCENT_RADIUS, CRESCENT_TUBE, 6, 24, CRESCENT_ARC);
  private readonly crescentMaterial = new THREE.MeshBasicMaterial({ color: CRESCENT_COLOR });
  private readonly fading: Fading[] = [];
  private shake = 0;

  constructor(private readonly scene: THREE.Scene) {
    // Open side of the arc faces backwards, so the crescent leads with its curve.
    this.crescentGeometry.rotateZ(Math.PI / 2 - CRESCENT_ARC / 2);
    this.crescentGeometry.rotateX(Math.PI / 2);
  }

  /** One crescent per slash in flight, pointing where it flies. */
  showSlashes(slashes: readonly SlashState[]): void {
    while (this.crescents.length < slashes.length) {
      const mesh = new THREE.Mesh(this.crescentGeometry, this.crescentMaterial);
      this.crescents.push(mesh);
      this.scene.add(mesh);
    }
    this.crescents.forEach((mesh, i) => {
      const slash = slashes[i];
      mesh.visible = slash !== undefined;
      if (!slash) return;
      const { position: p, direction: d } = slash;
      mesh.position.set(p.x, p.y, p.z);
      mesh.lookAt(p.x - d.x, p.y - d.y, p.z - d.z);
    });
  }

  /** A ring that spreads out to the shockwave's reach where the Brute landed. */
  shockwave(at: Vec3, cameraShake: number): void {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.85, 1, 48),
      new THREE.MeshBasicMaterial({ color: RING_COLOR, transparent: true, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    // `at` is the Brute's centre; the ring lies on the ground under its feet.
    ring.position.set(at.x, at.y - BRUTE.height / 2 + RING_LIFT, at.z);
    this.addFading(ring, RING_SECONDS);
    this.shake = Math.max(this.shake, cameraShake);
  }

  /** A short white flash where a hit landed. */
  flash(at: Vec3): void {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(FLASH_RADIUS, 12, 8),
      new THREE.MeshBasicMaterial({ color: FLASH_COLOR, transparent: true }),
    );
    mesh.position.set(at.x, at.y, at.z);
    this.addFading(mesh, FLASH_SECONDS);
  }

  /** Advances the rings and flashes, and returns this frame's camera offset. */
  update(dt: number): THREE.Vector3 {
    for (const f of [...this.fading]) {
      f.age += dt;
      const t = Math.min(1, f.age / f.seconds);
      const material = f.mesh.material as THREE.MeshBasicMaterial;
      material.opacity = 1 - t;
      if (f.mesh.geometry.type === "RingGeometry") f.mesh.scale.setScalar(0.2 + t * BRUTE_TUNING.shockwaveRadius);
      if (t >= 1) this.removeFading(f);
    }
    this.shake = Math.max(0, this.shake - SHAKE_DECAY * dt);
    const size = this.shake * SHAKE_METRES;
    return new THREE.Vector3((Math.random() * 2 - 1) * size, (Math.random() * 2 - 1) * size, (Math.random() * 2 - 1) * size);
  }

  private addFading(mesh: THREE.Mesh, seconds: number): void {
    this.scene.add(mesh);
    this.fading.push({ mesh, age: 0, seconds });
  }

  private removeFading(f: Fading): void {
    this.scene.remove(f.mesh);
    f.mesh.geometry.dispose();
    (f.mesh.material as THREE.Material).dispose();
    this.fading.splice(this.fading.indexOf(f), 1);
  }
}
