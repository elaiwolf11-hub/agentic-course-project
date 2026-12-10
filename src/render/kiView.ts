/**
 * Spec 007b (DRAFT) on screen: the ki bar under the health bar, the super menu while Ctrl is held, the ki
 * blasts in flight (glowing balls) and the energy wave's beam (a glowing rod that fades). Spec 007c reading 8:
 * the feet blast's flash, a flat ki-blue disc at the feet that fades.
 */
import * as THREE from "three";
import type { FeetBlastEvent, WaveEvent } from "../sim/combat";
import type { KiBlastState } from "../sim/kiShots";
import type { KiState } from "../sim/spiritKi";
import {
  FEET_FLASH_REACH,
  FEET_FLASH_SHOW_TIME,
  KI_BLAST_RADIUS,
  KI_BURST_RADIUS,
  KI_BURST_SHOW_TIME,
  KI_MAX,
  WAVE_RADIUS,
  WAVE_SHOW_TIME,
} from "../sim/spiritConfig";
import type { Vec3 } from "../sim/attacks";

const KI_COLOR = 0x7fd8ff;
const BALL_SEGMENTS = 12;
const BEAM_SEGMENTS = 12;
const FLASH_SEGMENTS = 24;
const FLASH_OPACITY = 0.8;
const BURST_OPACITY = 0.9;
/** Spec 007c v3 reading 12: the burst starts at this share of its full size and grows to it. */
const BURST_START_SCALE = 0.3;
const UP = new THREE.Vector3(0, 1, 0);
/** The menu's usual distance from the window's bottom edge (as in index.html), in px. */
export const SUPER_MENU_MIN_BOTTOM = 48;
/** Room between the menu's bottom edge and the top of the hint line, in px. */
export const SUPER_MENU_GAP = 8;
/** The menu's unscaled height in index.html: four 22 px rows with 5 px gaps. */
export const SUPER_MENU_BASE_HEIGHT = 4 * 22 + 3 * 5;
/** Spec 007c v3 reading 11: the menu's height is about this share of the window's height. */
export const SUPER_MENU_WINDOW_SHARE = 1 / 6;

/** Spec 007c v3 reading 11: the whole menu is scaled so it is about a sixth of the window's height. */
export function superMenuScale(viewportHeight: number): number {
  return (viewportHeight * SUPER_MENU_WINDOW_SHARE) / SUPER_MENU_BASE_HEIGHT;
}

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

interface Fading {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  readonly showTime: number;
  readonly opacity: number;
  /** Scale at the start, growing to 1 over the show time; absent for parts that keep their size. */
  readonly growFrom?: number;
  age: number;
}

export class KiView {
  private readonly balls = new Map<number, THREE.Mesh>();
  private readonly ballGeometry = new THREE.SphereGeometry(KI_BLAST_RADIUS, BALL_SEGMENTS, BALL_SEGMENTS);
  private readonly ballMaterial = new THREE.MeshBasicMaterial({ color: KI_COLOR });
  private readonly fading: Fading[] = [];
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
    this.addFading(mesh, WAVE_SHOW_TIME, 0.85);
  }

  /** Spec 007c reading 8: a flat ki-blue disc at the feet, as wide as the flash reaches, that fades. */
  showFeetFlash(flash: FeetBlastEvent): void {
    const geometry = new THREE.CircleGeometry(FEET_FLASH_REACH, FLASH_SEGMENTS);
    const material = new THREE.MeshBasicMaterial({
      color: KI_COLOR,
      transparent: true,
      opacity: FLASH_OPACITY,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(flash.at.x, flash.at.y, flash.at.z);
    mesh.rotation.x = -Math.PI / 2;
    this.addFading(mesh, FEET_FLASH_SHOW_TIME, FLASH_OPACITY);
  }

  /** Spec 007c v3 reading 12: a ki-blue ball at the hit point that grows to the burst size and fades. */
  showBurst(at: Vec3): void {
    const geometry = new THREE.SphereGeometry(KI_BURST_RADIUS, BALL_SEGMENTS, BALL_SEGMENTS);
    const material = new THREE.MeshBasicMaterial({ color: KI_COLOR, transparent: true, opacity: BURST_OPACITY, depthWrite: false });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(at.x, at.y, at.z);
    mesh.scale.setScalar(BURST_START_SCALE);
    this.addFading(mesh, KI_BURST_SHOW_TIME, BURST_OPACITY, BURST_START_SCALE);
  }

  private addFading(mesh: Fading["mesh"], showTime: number, opacity: number, growFrom?: number): void {
    this.scene.add(mesh);
    this.fading.push({ mesh, showTime, opacity, growFrom, age: 0 });
  }

  draw(ki: KiState | null, blasts: readonly KiBlastState[], superMenuOpen: boolean, dt: number): void {
    this.showBalls(blasts);
    this.fadeAll(dt);
    if (!this.hud || !ki) return;
    this.hud.superMenu.hidden = !superMenuOpen;
    if (superMenuOpen) {
      const bottom = superMenuBottom(this.hud.hint.getBoundingClientRect().top, window.innerHeight);
      this.hud.superMenu.style.bottom = `${bottom}px`;
      this.hud.superMenu.style.transform = `scale(${superMenuScale(window.innerHeight)})`;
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

  private fadeAll(dt: number): void {
    for (const item of [...this.fading]) {
      item.age += dt;
      const t = Math.min(1, item.age / item.showTime);
      item.mesh.material.opacity = item.opacity * (1 - t);
      if (item.growFrom !== undefined) item.mesh.scale.setScalar(item.growFrom + (1 - item.growFrom) * t);
      if (t < 1) continue;
      this.scene.remove(item.mesh);
      item.mesh.geometry.dispose();
      item.mesh.material.dispose();
      this.fading.splice(this.fading.indexOf(item), 1);
    }
  }
}
