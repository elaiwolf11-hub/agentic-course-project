/** Spec 003: how times are shown, and how a saved best time is read back. */

/** Text shown when there is no best time yet. */
export const NO_BEST_TIME = "--";

/** Seconds with 2 decimals, for example 34.27. */
export function formatTime(seconds: number): string {
  return seconds.toFixed(2);
}

export function formatBestTime(best: number | null): string {
  return best === null ? NO_BEST_TIME : formatTime(best);
}

/** A saved best time is only trusted when it is a finite number above 0; anything else counts as none. */
export function parseBestTime(raw: string | null): number | null {
  if (raw === null || raw.trim() === "") return null;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : null;
}
