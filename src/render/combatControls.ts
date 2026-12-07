/**
 * Spec 004 items 1, 2, 18 and 19: left click punches, right click slashes, Del erases the Brute, End pauses
 * or resumes Brute spawns. Spec 006 item 20: Insert erases the Ninja, Home pauses or resumes Ninja spawns.
 * Presses are latched so a quick click is never missed between steps.
 * Spec 007b: a click made with Ctrl held is latched apart (`ctrlLeft`, `ctrlRight`): Spirit Warrior's supers.
 */
import { NO_ACTION, type Aim, type CombatInput } from "../sim/combat";

const LEFT_BUTTON = 0;
const RIGHT_BUTTON = 2;
const TEST_KEYS: ReadonlySet<string> = new Set(["Delete", "End", "Insert", "Home"]);

export class CombatControls {
  private punch = false;
  private slash = false;
  private ctrlLeft = false;
  private ctrlRight = false;
  private erase = false;
  private togglePause = false;
  private eraseNinja = false;
  private toggleNinjaPause = false;

  constructor(canvas: HTMLElement, keys: Window) {
    canvas.addEventListener("mousedown", (event) => {
      // The click that captures the mouse (at the start, or after Esc) is not an attack.
      if (document.pointerLockElement !== canvas) return;
      // Spec 007a-3 reading 14 and 007b: Ctrl + left click is the super slot, so it never punches.
      const ctrl = event.ctrlKey || event.metaKey;
      if (event.button === LEFT_BUTTON) {
        if (ctrl) this.ctrlLeft = true;
        else this.punch = true;
      }
      if (event.button === RIGHT_BUTTON) {
        if (ctrl) this.ctrlRight = true;
        else this.slash = true;
      }
    });
    // Right click is the slash, not the browser menu.
    canvas.addEventListener("contextmenu", (event) => event.preventDefault());
    keys.addEventListener("keydown", (event) => this.onKeyDown(event));
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (!TEST_KEYS.has(event.code)) return;
    event.preventDefault();
    if (event.repeat) return;
    if (event.code === "Delete") this.erase = true;
    else if (event.code === "End") this.togglePause = true;
    else if (event.code === "Insert") this.eraseNinja = true;
    else this.toggleNinjaPause = true;
  }

  /** Input for one step. Presses are consumed: they count for exactly one step. */
  read(yaw: number, aim: Aim): CombatInput {
    const input: CombatInput = {
      ...NO_ACTION,
      punch: this.punch,
      slash: this.slash,
      ctrlLeft: this.ctrlLeft,
      ctrlRight: this.ctrlRight,
      erase: this.erase,
      togglePause: this.togglePause,
      eraseNinja: this.eraseNinja,
      toggleNinjaPause: this.toggleNinjaPause,
      yaw,
      aim,
    };
    this.punch = false;
    this.slash = false;
    this.ctrlLeft = false;
    this.ctrlRight = false;
    this.erase = false;
    this.togglePause = false;
    this.eraseNinja = false;
    this.toggleNinjaPause = false;
    return input;
  }
}
