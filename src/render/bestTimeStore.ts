/** Spec 003: keeps the best course time in the browser's local storage, so it survives a reload. */
import { parseBestTime } from "../sim/bestTime";

export const BEST_TIME_KEY = "agentic-course.bestTime";

/** The part of the browser's Storage this needs (so tests can pass a stand-in). */
export type BestTimeStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/**
 * Gets the storage when it is used, not before: in the browser, reading `window.localStorage` itself
 * throws when storage is blocked, and that must not stop the game.
 */
export type StorageSource = () => BestTimeStorage;

export const browserStorage: StorageSource = () => window.localStorage;

/** The saved best time, or null when there is none, it is damaged, or storage is blocked. */
export function loadBestTime(source: StorageSource): number | null {
  try {
    return parseBestTime(source().getItem(BEST_TIME_KEY));
  } catch (error) {
    console.warn("Could not read the saved best time", error);
    return null;
  }
}

/** Saves the best time, or removes it when `best` is null. A blocked storage only logs a warning. */
export function saveBestTime(source: StorageSource, best: number | null): void {
  try {
    const storage = source();
    if (best === null) storage.removeItem(BEST_TIME_KEY);
    else storage.setItem(BEST_TIME_KEY, String(best));
  } catch (error) {
    console.warn("Could not save the best time", error);
  }
}

/** Call after every step: saves the best time only when it changed (a faster finish, or Reset Record). */
export function saveBestIfChanged(source: StorageSource, before: number | null, after: number | null): void {
  if (after !== before) saveBestTime(source, after);
}
