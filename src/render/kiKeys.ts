/**
 * Spec 007b (DRAFT): Q throws a ki blast (latched, one per press), C charges ki while held, and either Ctrl
 * opens the super menu while held. Ctrl + click itself is read by CombatControls.
 */
/** Spec 007a-3 reading 13: Cmd (Meta) counts as Ctrl. */
export const CTRL_CODES: ReadonlySet<string> = new Set(["ControlLeft", "ControlRight", "MetaLeft", "MetaRight"]);

export interface KiKeysInput {
  readonly kiBlast: boolean;
  readonly charge: boolean;
  /** Spec 007c v3 reading 5: Space went down with Ctrl (or Cmd) since the last step; a held key's repeats do not count. */
  readonly feetBeamPressed: boolean;
  /** That Ctrl + Space press is still held: it ends when Space or Ctrl goes up, or focus is lost. */
  readonly feetBeamHeld: boolean;
}

export class KiKeys {
  private blastPressed = false;
  private feetPressed = false;
  private feetHeld = false;
  private chargeHeld = false;
  private ctrlHeld = false;

  constructor(target: Window) {
    target.addEventListener("keydown", (event) => this.onKeyDown(event));
    target.addEventListener("keyup", (event) => this.onKeyUp(event));
    target.addEventListener("blur", () => this.releaseAll());
  }

  /** The super menu shows while Ctrl is held. */
  get superMenuOpen(): boolean {
    return this.ctrlHeld;
  }

  private onKeyDown(event: KeyboardEvent): void {
    if (CTRL_CODES.has(event.code)) {
      this.ctrlHeld = true;
      return;
    }
    // A missed Ctrl key-up (focus lost mid-press) is corrected by the next key.
    this.ctrlHeld = event.ctrlKey || event.metaKey;
    if (event.code === "KeyC") this.chargeHeld = true;
    // Spec 007b v4 reading 6: Q has no super in its slot, so Ctrl + Q is the normal ki blast.
    if (event.code === "KeyQ" && !event.repeat) this.blastPressed = true;
    if (event.code === "Space" && this.ctrlHeld && !event.repeat) {
      this.feetPressed = true;
      this.feetHeld = true;
    }
    if (!this.ctrlHeld) this.feetHeld = false;
  }

  private onKeyUp(event: KeyboardEvent): void {
    if (CTRL_CODES.has(event.code)) {
      this.ctrlHeld = false;
      this.feetHeld = false;
    }
    if (event.code === "Space") this.feetHeld = false;
    if (event.code === "KeyC") this.chargeHeld = false;
  }

  private releaseAll(): void {
    this.blastPressed = false;
    this.feetPressed = false;
    this.feetHeld = false;
    this.chargeHeld = false;
    this.ctrlHeld = false;
  }

  /** Input for one step. The Q and Ctrl + Space presses are consumed: each counts for exactly one step. */
  read(): KiKeysInput {
    const input = { kiBlast: this.blastPressed, charge: this.chargeHeld, feetBeamPressed: this.feetPressed, feetBeamHeld: this.feetHeld };
    this.blastPressed = false;
    this.feetPressed = false;
    return input;
  }
}
