/** Spec 003: keeps the best course time in the browser's local storage, so it survives a reload. */
import { parseBestTime } from "../sim/bestTime";

export const BEST_TIME_KEY = "agentic-course.bestTime";

/** The part of the browser's Storage this needs (so tests can pass a stand-in). */
export type BestTimeStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** The saved best time, or null when there is none, it is damaged, or storage is blocked. */
export function loadBestTime(storage: BestTimeStorage): number | null {
  try {
    return parseBestTime(storage.getItem(BEST_TIME_KEY));
  } catch (error) {
    console.warn("Could not read the saved best time", error);
    return null;
  }
}

/** Saves the best time, or removes it when `best` is null. A blocked storage only logs a warning. */
export function saveBestTime(storage: BestTimeStorage, best: number | null): void {
  try {
    if (best === null) storage.removeItem(BEST_TIME_KEY);
    else storage.setItem(BEST_TIME_KEY, String(best));
  } catch (error) {
    console.warn("Could not save the best time", error);
  }
}
