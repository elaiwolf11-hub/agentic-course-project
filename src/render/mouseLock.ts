/** The part of an element that locks the mouse. Older browsers return nothing instead of a promise. */
export interface LockableElement {
  requestPointerLock(options?: { unadjustedMovement?: boolean }): Promise<void> | undefined;
}

/**
 * Locks the mouse to the game, asking for raw mouse input first.
 * Chrome on Windows can report one fake mouse movement of hundreds of pixels during fast turns
 * (Chromium issue 40547981), which snaps the camera. Raw input avoids it. Without raw input
 * support it falls back to a plain lock. It never throws, so a refused lock cannot crash the page.
 */
export async function lockMouse(element: LockableElement): Promise<void> {
  try {
    await element.requestPointerLock({ unadjustedMovement: true });
  } catch {
    try {
      await element.requestPointerLock();
    } catch (error: unknown) {
      console.warn("Could not lock the mouse; click the game to try again.", error);
    }
  }
}
