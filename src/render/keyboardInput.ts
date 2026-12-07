import { NO_INPUT, type SimInput } from "../sim/input";

/** Collects W A S D, Space and Shift. Jump and dash are latched so a quick tap is never missed between steps. */
export class KeyboardInput {
  private readonly held = new Set<string>();
  private jumpPressed = false;
  private dashPressed = false;

  constructor(target: Window) {
    target.addEventListener("keydown", (event) => this.onKeyDown(event));
    target.addEventListener("keyup", (event) => this.held.delete(event.code));
    target.addEventListener("blur", () => this.held.clear());
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (event.code === "Space") event.preventDefault();
    if (event.repeat) return;
    // Spec 007a-0 reading 5: under the Keyboard Lock, browser shortcuts such as Ctrl+W reach the page; they do nothing in the game.
    if (event.ctrlKey || event.metaKey) return;
    this.held.add(event.code);
    if (event.code === "Space") this.jumpPressed = true;
    if (event.code === "ShiftLeft" || event.code === "ShiftRight") this.dashPressed = true;
  }

  /** Input for one simulation step. Presses are consumed: they count for exactly one step. */
  read(yaw: number): SimInput {
    const input: SimInput = {
      ...NO_INPUT,
      forward: this.held.has("KeyW"),
      back: this.held.has("KeyS"),
      left: this.held.has("KeyA"),
      right: this.held.has("KeyD"),
      jump: this.jumpPressed,
      dash: this.dashPressed,
      yaw,
    };
    this.jumpPressed = false;
    this.dashPressed = false;
    return input;
  }
}
