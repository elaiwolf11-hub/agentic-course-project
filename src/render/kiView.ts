/**
 * Spec 007b (DRAFT) on screen: the ki bar under the health bar, the super menu while Ctrl is held, the ki
 * blasts in flight (glowing balls) and the energy wave's beam (a glowing rod that fades). Spec 007c v3: the feet
 * beam (a ki-blue rod from the feet, shown while it fires, reading 8) and the ki blast burst (reading 12).
 */
import * as THREE from "three";
import type { FeetBeamEvent, WaveEvent } from "../sim/combat";
import type { KiBlastState } from "../sim/kiShots";
import type { KiState } from "../sim/spiritKi";
import { getMoveStats, getSpiritStats } from "../sim/spiritConfig";
import type { Vec3 } from "../sim/attacks";

const KI_BLAST_STATS = getMoveStats("kiBlast");
const FEET_BEAM_STATS = getMoveStats("feetBeam");
const WAVE_STATS = getMoveStats("wave");
const SPIRIT_STATS = getSpiritStats();

/** Spec 008d: how wide the feet beam starts at the feet of a figure that tells where they are, about as wide as both. */
const FEET_BEAM_START_RADIUS = 0.15;
const KI_COLOR = 0x7fd8ff;
const CLASH_COLOR = 0xffffff;
const BALL_SEGMENTS = 12;
const BEAM_SEGMENTS = 12;
const WAVE_OPACITY = 0.85;
const BURST_OPACITY = 0.9;
/** Spec 007c v3 reading 12: the burst starts at this share of its full size and grows to it. */
const BURST_START_SCALE = 0.3;
/**
 * Spec 007c v8 (N2 C), verify 2 (CL1): the clash flash is pure white at full size at once, and stays fully white for
 * this share of its show time before it fades, so it reads as white even half hidden behind a body.
 */
const CLASH_OPACITY = 1;
const CLASH_HOLD_SHARE = 0.5;

/** The opacity of a fading part at `t` (0 to 1 of its show time): `peak` until `holdShare`, then down to 0. */
export function fadeOpacity(peak: number, t: number, holdShare = 0): number {
  if (t <= holdShare) return peak;
  return peak * Math.max(0, (1 - t) / (1 - holdShare));
}
const UP = new THREE.Vector3(0, 1, 0);

/** A rod (a cylinder along its own up axis) laid from one point to another: its middle halfway, its length along the line. */
export function layRod(rod: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3): void {
  rod.position.copy(from).add(to).multiplyScalar(0.5);
  rod.quaternion.setFromUnitVectors(UP, to.clone().sub(from).normalize());
}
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

/** How a flash ball looks: its peak opacity, its start size (absent: full size) and how long it holds. */
interface FlashLook {
  readonly opacity: number;
  readonly growFrom?: number;
  readonly holdShare?: number;
}

const BURST_LOOK: FlashLook = { opacity: BURST_OPACITY, growFrom: BURST_START_SCALE };

interface Fading {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  readonly showTime: number;
  readonly opacity: number;
  /** Scale at the start, growing to 1 over the show time; absent for parts that keep their size. */
  readonly growFrom?: number;
  /** Share of the show time it stays at full opacity before fading (0: fades from the start). */
  readonly holdShare?: number;
  age: number;
}

export class KiView {
  private readonly balls = new Map<number, THREE.Mesh>();
  private readonly ballGeometry = new THREE.SphereGeometry(KI_BLAST_STATS.radius, BALL_SEGMENTS, BALL_SEGMENTS);
  private readonly ballMaterial = new THREE.MeshBasicMaterial({ color: KI_COLOR });
  private readonly fading: Fading[] = [];
  private lastKiText = "";
  /** Two rods, one unit long: as wide at both ends, and narrow at the feet, where a wide one would hide him from behind. */
  private readonly evenRod = new THREE.CylinderGeometry(FEET_BEAM_STATS.radius, FEET_BEAM_STATS.radius, 1, BEAM_SEGMENTS, 1, false);
  private readonly widerRod = new THREE.CylinderGeometry(FEET_BEAM_STATS.radius, FEET_BEAM_START_RADIUS, 1, BEAM_SEGMENTS, 1, false);
  private feetBeamNow: FeetBeamEvent | null = null;
  /** Spec 007c v3 reading 8: one rod, stretched along the feet beam while it fires. */
  private readonly feetBeam = new THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>(
    this.evenRod,
    new THREE.MeshBasicMaterial({ color: KI_COLOR, transparent: true, opacity: WAVE_OPACITY }),
  );

  /** `hud` is null for a Character without ki (the Test Character): nothing is shown. */
  constructor(
    private readonly scene: THREE.Scene,
    private readonly hud: KiHudElements | null,
  ) {
    if (hud) hud.bar.hidden = false;
    this.feetBeam.visible = false;
    scene.add(this.feetBeam);
  }

  /** A fading beam from the hand to where the wave stopped. */
  showWave(wave: WaveEvent): void {
    const from = new THREE.Vector3(wave.from.x, wave.from.y, wave.from.z);
    const to = new THREE.Vector3(wave.to.x, wave.to.y, wave.to.z);
    const length = from.distanceTo(to);
    if (length <= 0) return;
    const geometry = new THREE.CylinderGeometry(WAVE_STATS.radius, WAVE_STATS.radius, length, BEAM_SEGMENTS, 1, false);
    const material = new THREE.MeshBasicMaterial({ color: KI_COLOR, transparent: true, opacity: WAVE_OPACITY });
    const mesh = new THREE.Mesh(geometry, material);
    layRod(mesh, from, to);
    this.addFading(mesh, WAVE_STATS.showTime, WAVE_OPACITY);
  }

  /** Spec 007c v3 reading 8: the feet beam of this step, or null when it does not fire. `drawFeetBeam` draws it. */
  showFeetBeam(beam: FeetBeamEvent | null): void {
    this.feetBeamNow = beam;
  }

  /** Spec 008d reading 14: from the feet the player sees, or (null) from where it hits. It ends where it hits either way. */
  drawFeetBeam(feet: Vec3 | null): void {
    const beam = this.feetBeamNow;
    const start = feet ?? beam?.from;
    const from = start ? new THREE.Vector3(start.x, start.y, start.z) : null;
    const to = beam ? new THREE.Vector3(beam.to.x, beam.to.y, beam.to.z) : null;
    const length = from && to ? from.distanceTo(to) : 0;
    this.feetBeam.visible = length > 0;
    if (!from || !to || length <= 0) return;
    this.feetBeam.geometry = feet ? this.widerRod : this.evenRod;
    this.feetBeam.scale.set(1, length, 1);
    layRod(this.feetBeam, from, to);
  }

  /** Spec 007c v3 reading 12: a ki-blue ball at the hit point that grows to the burst size and fades. */
  showBurst(at: Vec3): void {
    this.showFlash(at, SPIRIT_STATS.kiBurstRadius, KI_COLOR, SPIRIT_STATS.kiBurstShowTime);
  }

  /** Spec 007c v8 (N2 C): a clash shows as a white flash on whoever was hit. */
  showClash(at: Vec3): void {
    this.showFlash(at, SPIRIT_STATS.clashFlashRadius, CLASH_COLOR, SPIRIT_STATS.clashFlashShowTime, { opacity: CLASH_OPACITY, holdShare: CLASH_HOLD_SHARE });
  }

  private showFlash(at: Vec3, radius: number, color: number, showTime: number, look: FlashLook = BURST_LOOK): void {
    const geometry = new THREE.SphereGeometry(radius, BALL_SEGMENTS, BALL_SEGMENTS);
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: look.opacity, depthWrite: false });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(at.x, at.y, at.z);
    if (look.growFrom !== undefined) mesh.scale.setScalar(look.growFrom);
    this.addFading(mesh, showTime, look.opacity, look.growFrom, look.holdShare);
  }

  private addFading(mesh: Fading["mesh"], showTime: number, opacity: number, growFrom?: number, holdShare?: number): void {
    this.scene.add(mesh);
    this.fading.push({ mesh, showTime, opacity, growFrom, holdShare, age: 0 });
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
    const text = `${Math.floor(ki.ki)} / ${SPIRIT_STATS.kiMax}`;
    if (text === this.lastKiText) return;
    this.lastKiText = text;
    this.hud.fill.style.width = `${(100 * ki.ki) / SPIRIT_STATS.kiMax}%`;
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
      item.mesh.material.opacity = fadeOpacity(item.opacity, t, item.holdShare);
      if (item.growFrom !== undefined) item.mesh.scale.setScalar(item.growFrom + (1 - item.growFrom) * t);
      if (t < 1) continue;
      this.scene.remove(item.mesh);
      item.mesh.geometry.dispose();
      item.mesh.material.dispose();
      this.fading.splice(this.fading.indexOf(item), 1);
    }
  }
}
