/**
 * Spec 004 items 1, 2, 18 and 19: left click punches, right click slashes, Del erases the Brute, End pauses
 * or resumes Brute spawns. Presses are latched so a quick click is never missed between steps.
 */
import { NO_ACTION, type Aim, type CombatInput } from "../sim/combat";

const LEFT_BUTTON = 0;
const RIGHT_BUTTON = 2;

export class CombatControls {
  private punch = false;
  private slash = false;
  private erase = false;
  private togglePause = false;

  constructor(canvas: HTMLElement, keys: Window) {
    canvas.addEventListener("mousedown", (event) => {
      // The click that captures the mouse (at the start, or after Esc) is not an attack.
      if (document.pointerLockElement !== canvas) return;
      if (event.button === LEFT_BUTTON) this.punch = true;
      if (event.button === RIGHT_BUTTON) this.slash = true;
    });
    // Right click is the slash, not the browser menu.
    canvas.addEventListener("contextmenu", (event) => event.preventDefault());
    keys.addEventListener("keydown", (event) => this.onKeyDown(event));
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (event.code !== "Delete" && event.code !== "End") return;
    event.preventDefault();
    if (event.repeat) return;
    if (event.code === "Delete") this.erase = true;
    else this.togglePause = true;
  }

  /** Input for one step. Presses are consumed: they count for exactly one step. */
  read(yaw: number, aim: Aim): CombatInput {
    const input: CombatInput = {
      ...NO_ACTION,
      punch: this.punch,
      slash: this.slash,
      erase: this.erase,
      togglePause: this.togglePause,
      yaw,
      aim,
    };
    this.punch = false;
    this.slash = false;
    this.erase = false;
    this.togglePause = false;
    return input;
  }
}
