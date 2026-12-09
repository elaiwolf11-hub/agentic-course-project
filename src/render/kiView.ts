/**
 * Spec 007b (DRAFT) on screen: the ki bar under the health bar, the super menu while Ctrl is held, the ki
 * blasts in flight (glowing balls) and the energy wave's beam (a glowing rod that fades).
 */
import * as THREE from "three";
import type { WaveEvent } from "../sim/combat";
import type { KiBlastState } from "../sim/kiShots";
import type { KiState } from "../sim/spiritKi";
import { KI_BLAST_RADIUS, KI_MAX, WAVE_RADIUS, WAVE_SHOW_TIME } from "../sim/spiritConfig";

const KI_COLOR = 0x7fd8ff;
const BALL_SEGMENTS = 12;
const BEAM_SEGMENTS = 12;
const UP = new THREE.Vector3(0, 1, 0);
/** The menu's usual distance from the window's bottom edge (as in index.html), in px. */
export const SUPER_MENU_MIN_BOTTOM = 48;
/** Room between the menu's bottom edge and the top of the hint line, in px. */
export const SUPER_MENU_GAP = 8;

/**
 * Spec 007b reading 16 (W7): the whole super menu sits higher than the top of the hint line. The hint wraps to
 * more lines in a narrow window, so the menu's `bottom` (px from the window's bottom) follows the hint's top.
 */
export function superMenuBottom(hintTop: number, viewportHeight: number): number {
  return Math.max(SUPER_MENU_MIN_BOTTOM, viewportHeight - hintTop + SUPER_MENU_GAP);
}

export interface KiHudElements {
  readonly bar: HTMLElement;
  readonly fill: HTMLElement;
  readonly text: HTMLElement;
  readonly superMenu: HTMLElement;
  readonly hint: HTMLElement;
}

interface Beam {
  readonly mesh: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>;
  age: number;
}

export class KiView {
  private readonly balls = new Map<number, THREE.Mesh>();
  private readonly ballGeometry = new THREE.SphereGeometry(KI_BLAST_RADIUS, BALL_SEGMENTS, BALL_SEGMENTS);
  private readonly ballMaterial = new THREE.MeshBasicMaterial({ color: KI_COLOR });
  private readonly beams: Beam[] = [];
  private lastKiText = "";

  /** `hud` is null for a Character without ki (the Test Character): nothing is shown. */
  constructor(
    private readonly scene: THREE.Scene,
    private readonly hud: KiHudElements | null,
  ) {
    if (hud) hud.bar.hidden = false;
  }

  /** A fading beam from the hand to where the wave stopped. */
  showWave(wave: WaveEvent): void {
    const from = new THREE.Vector3(wave.from.x, wave.from.y, wave.from.z);
    const to = new THREE.Vector3(wave.to.x, wave.to.y, wave.to.z);
    const length = from.distanceTo(to);
    if (length <= 0) return;
    const geometry = new THREE.CylinderGeometry(WAVE_RADIUS, WAVE_RADIUS, length, BEAM_SEGMENTS, 1, false);
    const material = new THREE.MeshBasicMaterial({ color: KI_COLOR, transparent: true, opacity: 0.85 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.copy(from).add(to).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(UP, to.clone().sub(from).normalize());
    this.scene.add(mesh);
    this.beams.push({ mesh, age: 0 });
  }

  draw(ki: KiState | null, blasts: readonly KiBlastState[], superMenuOpen: boolean, dt: number): void {
    this.showBalls(blasts);
    this.fadeBeams(dt);
    if (!this.hud || !ki) return;
    this.hud.superMenu.hidden = !superMenuOpen;
    if (superMenuOpen) {
      const bottom = superMenuBottom(this.hud.hint.getBoundingClientRect().top, window.innerHeight);
      this.hud.superMenu.style.bottom = `${bottom}px`;
    }
    const text = `${Math.floor(ki.ki)} / ${KI_MAX}`;
    if (text === this.lastKiText) return;
    this.lastKiText = text;
    this.hud.fill.style.width = `${(100 * ki.ki) / KI_MAX}%`;
    this.hud.text.textContent = text;
  }

  private showBalls(blasts: readonly KiBlastState[]): void {
    const alive = new Set<number>();
    for (const b of blasts) {
      alive.add(b.id);
      const mesh = this.balls.get(b.id) ?? this.addBall(b.id);
      mesh.position.set(b.position.x, b.position.y, b.position.z);
    }
    for (const [id, mesh] of this.balls) {
      if (alive.has(id)) continue;
      this.scene.remove(mesh);
      this.balls.delete(id);
    }
  }

  private addBall(id: number): THREE.Mesh {
    const mesh = new THREE.Mesh(this.ballGeometry, this.ballMaterial);
    this.scene.add(mesh);
    this.balls.set(id, mesh);
    return mesh;
  }

  private fadeBeams(dt: number): void {
    for (const beam of [...this.beams]) {
      beam.age += dt;
      const t = Math.min(1, beam.age / WAVE_SHOW_TIME);
      beam.mesh.material.opacity = 0.85 * (1 - t);
      if (t < 1) continue;
      this.scene.remove(beam.mesh);
      beam.mesh.geometry.dispose();
      beam.mesh.material.dispose();
      this.beams.splice(this.beams.indexOf(beam), 1);
    }
  }
}
