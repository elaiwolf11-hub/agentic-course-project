import { NO_INPUT, type SimInput } from "../sim/input";

/** Collects W A S D, Space and Shift. Jump and dash are latched so a quick tap is never missed between steps. */
export class KeyboardInput {
  private readonly held = new Set<string>();
  private jumpPressed = false;
  private dashPressed = false;

  /** `isMouseCaptured` says whether the game holds the mouse; only then are browser shortcuts blocked. */
  constructor(
    target: Window,
    private readonly isMouseCaptured: () => boolean = () => false,
  ) {
    target.addEventListener("keydown", (event) => this.onKeyDown(event));
    target.addEventListener("keyup", (event) => this.held.delete(event.code));
    target.addEventListener("blur", () => this.held.clear());
  }

  private onKeyDown(event: KeyboardEvent): void {
    // Spec 007a-0 ruling 13: under the Keyboard Lock, browser shortcuts such as Ctrl+W reach the page; while the
    // mouse is captured they do nothing in the browser (Ctrl+A selects no text).
    const isShortcut = event.ctrlKey || event.metaKey;
    if (event.code === "Space" || (isShortcut && this.isMouseCaptured())) event.preventDefault();
    if (event.repeat) return;
    // Spec 007a-3: Ctrl never blocks W A S D or Shift. Ctrl+Space is kept for a super attack slot (reading 8), so it does not jump.
    this.held.add(event.code);
    if (event.code === "Space" && !isShortcut) this.jumpPressed = true;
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
