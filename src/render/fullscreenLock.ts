/**
 * Spec 007a-0 behaviour 3: the click that captures the mouse also puts the page in fullscreen and locks the
 * keyboard, so browser shortcuts such as Ctrl+W reach the game instead of closing the tab. Every key is
 * locked except Esc (the user's ruling), so one Esc press still frees the mouse and leaves fullscreen.
 * The Keyboard Lock exists only in Chrome and Edge, and works only in fullscreen. Nothing here throws:
 * a refused fullscreen or lock leaves the game playing in the window.
 */

/** The parts of `document` this uses. */
export interface FullscreenDocument {
  readonly fullscreenElement: Element | null;
  exitFullscreen(): Promise<void>;
  addEventListener(type: "fullscreenchange", listener: () => void): void;
}

/** The element that goes fullscreen (the whole page, so the HUD stays visible). */
export interface FullscreenRoot {
  requestFullscreen(): Promise<void> | undefined;
}

/** `navigator.keyboard`, where the browser has it. */
export interface KeyboardLock {
  lock(codes?: string[]): Promise<void>;
  unlock(): void;
}

const letters = Array.from({ length: 26 }, (_, i) => `Key${String.fromCharCode(65 + i)}`);
const digits = Array.from({ length: 10 }, (_, i) => `Digit${i}`);
const functionKeys = Array.from({ length: 12 }, (_, i) => `F${i + 1}`);
const numpadDigits = Array.from({ length: 10 }, (_, i) => `Numpad${i}`);

/** Every key code on a standard keyboard except Escape (spec 007a-0 reading 4). */
export const LOCKED_KEY_CODES: readonly string[] = [
  ...letters,
  ...digits,
  ...functionKeys,
  ...numpadDigits,
  "Backquote", "Minus", "Equal", "BracketLeft", "BracketRight", "Backslash", "IntlBackslash",
  "Semicolon", "Quote", "Comma", "Period", "Slash",
  "Tab", "CapsLock", "Space", "Enter", "Backspace",
  "ShiftLeft", "ShiftRight", "ControlLeft", "ControlRight", "AltLeft", "AltRight", "MetaLeft", "MetaRight", "ContextMenu",
  "Insert", "Delete", "Home", "End", "PageUp", "PageDown",
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
  "PrintScreen", "ScrollLock", "Pause", "NumLock",
  "NumpadAdd", "NumpadSubtract", "NumpadMultiply", "NumpadDivide", "NumpadDecimal", "NumpadEnter",
];

export class FullscreenLock {
  private keysLocked = false;

  constructor(
    private readonly doc: FullscreenDocument,
    private readonly root: FullscreenRoot,
    private readonly keyboard: KeyboardLock | undefined,
  ) {
    doc.addEventListener("fullscreenchange", () => this.onFullscreenChange());
  }

  get isFullscreen(): boolean {
    return this.doc.fullscreenElement !== null;
  }

  /** The lock only counts while fullscreen: outside it the browser keeps its shortcuts. */
  get isKeyboardLocked(): boolean {
    return this.keysLocked && this.isFullscreen;
  }

  /** Call from the click that captures the mouse, after asking for the mouse lock. Never throws. */
  async enter(): Promise<void> {
    if (!this.isFullscreen) {
      try {
        await this.root.requestFullscreen();
      } catch (error: unknown) {
        console.warn("Could not go fullscreen; the game plays in the window.", error);
        return;
      }
      if (!this.isFullscreen) return; // an old browser that returned nothing and did not switch
    }
    await this.lockKeys();
  }

  /**
   * Call on every click on the game, with whether the mouse was already captured before it.
   * Only the click that captures the mouse asks (spec 007a-0 reading 6): a punch never does, even after a refusal.
   */
  async onGameClick(wasMouseCaptured: boolean): Promise<void> {
    if (wasMouseCaptured) return;
    await this.enter();
  }

  /** The mouse lock ended (Esc, or the browser took it back): leave fullscreen too. */
  onMouseFreed(): void {
    if (!this.isFullscreen) return;
    this.doc.exitFullscreen().catch((error: unknown) => console.warn("Could not leave fullscreen.", error));
  }

  /** The F3 panel's lines for criteria 5-7. */
  debugLines(): readonly string[] {
    return [`fullscreen: ${this.isFullscreen ? "yes" : "no"}`, `keyboard lock: ${this.isKeyboardLocked ? "on" : "off"}`];
  }

  private async lockKeys(): Promise<void> {
    if (!this.keyboard) return;
    try {
      await this.keyboard.lock([...LOCKED_KEY_CODES]);
      this.keysLocked = true;
    } catch (error: unknown) {
      this.keysLocked = false;
      console.warn("Could not lock the keyboard; browser shortcuts such as Ctrl+W stay active.", error);
    }
  }

  private onFullscreenChange(): void {
    if (this.isFullscreen || !this.keysLocked) return;
    this.keysLocked = false;
    this.keyboard?.unlock();
  }
}
