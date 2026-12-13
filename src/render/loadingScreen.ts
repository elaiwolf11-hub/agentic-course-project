/** Spec 008b reading 8: what the player sees while the chosen character loads, and when it could not. */

type Shown = Pick<HTMLElement, "hidden">;

export interface LoadingScreenParts {
  /** Covers the whole page. */
  readonly screen: Shown;
  readonly sign: Shown;
  /** The message and the "try again" button. */
  readonly failed: Shown;
}

/**
 * Runs `load` behind the loading sign. The sign stays until the game takes it away with its first picture (V2), so the
 * player never sees an empty page. Gives null if it failed; then the message and the button stay on screen.
 */
export async function behindLoadingScreen<T>(parts: LoadingScreenParts, load: () => Promise<T>): Promise<T | null> {
  parts.screen.hidden = false;
  try {
    return await load();
  } catch (error: unknown) {
    console.error("Spirit Warrior's model could not load, so the game did not start.", error);
    parts.sign.hidden = true;
    parts.failed.hidden = false;
    return null;
  }
}
