import { debugReadout } from "../sim/debugReadout";
import type { CharacterState } from "../sim/simulation";

const UPDATE_INTERVAL_MS = 50; // 20 updates per second; the spec asks for at least 10
const TOGGLE_KEY = "F3";

export function formatReadout(state: CharacterState, cameraYaw: number, extraLines: readonly string[]): string {
  const r = debugReadout(state, cameraYaw);
  return [
    `speed: ${r.speedBodyLengths.toFixed(2)} body lengths/s`,
    `speed 3D: ${r.speed3dBodyLengths.toFixed(2)} body lengths/s`,
    `feet height: ${Math.max(0, r.feetHeightBodyLengths).toFixed(2)} body lengths`,
    `on ground: ${r.grounded ? "yes" : "no"}`,
    `dash charges: ${r.dashCharges}`,
    `position: x ${r.positionBodyLengths.x.toFixed(2)}, z ${r.positionBodyLengths.z.toFixed(2)} body lengths`,
    `camera: ${r.cameraDegrees.toFixed(0)} degrees`,
    ...extraLines,
  ].join("\n");
}

/** Page-text debug panel over the game. F3 shows or hides it; it starts hidden. */
export class DebugPanel {
  private lastUpdate = Number.NEGATIVE_INFINITY;

  constructor(
    private readonly element: HTMLElement,
    keyTarget: EventTarget,
  ) {
    this.element.hidden = true;
    keyTarget.addEventListener("keydown", (event) => this.onKeyDown(event as KeyboardEvent));
  }

  /** `extraLines` is only called when the panel redraws (spec 004 adds the combat lines). */
  tick(now: number, state: CharacterState, cameraYaw: number, extraLines: () => readonly string[] = () => []): void {
    if (this.element.hidden || now - this.lastUpdate < UPDATE_INTERVAL_MS) return;
    this.element.textContent = formatReadout(state, cameraYaw, extraLines());
    this.lastUpdate = now;
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (event.code !== TOGGLE_KEY || event.repeat) return;
    event.preventDefault();
    this.element.hidden = !this.element.hidden;
    this.lastUpdate = Number.NEGATIVE_INFINITY; // refresh on the next frame after opening
  }
}
