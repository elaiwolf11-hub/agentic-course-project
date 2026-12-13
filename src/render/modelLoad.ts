/**
 * Spec 008b reading 8: loading the chosen character's model. A try that fails, or that makes no progress for too long,
 * is tried again by itself a few times; there is no stickman to fall back to.
 */

export interface ModelLoadSettings {
  readonly noProgressSeconds: number;
  readonly retryWaitSeconds: readonly number[];
}

/** Change the loading times here; nothing else repeats them. */
export const MODEL_LOAD_SETTINGS: ModelLoadSettings = {
  /** A try fails after this many seconds in which nothing more arrived. */
  noProgressSeconds: 20,
  /** Seconds to wait before each retry; the number of entries is the number of retries. */
  retryWaitSeconds: [2, 4, 8],
};

/** One try. It calls `progress` whenever more arrives; `cancelled` fires when the try is over, so it can clean up. */
export type LoadTry<T> = (progress: () => void, cancelled: AbortSignal) => Promise<T>;

export async function loadWithRetries<T>(attempt: LoadTry<T>, settings: ModelLoadSettings = MODEL_LOAD_SETTINGS): Promise<T> {
  for (const wait of settings.retryWaitSeconds) {
    try {
      return await tryOnce(attempt, settings.noProgressSeconds);
    } catch {
      // Not reported yet: only the last try's error reaches the caller (reading 8).
      await pause(wait);
    }
  }
  return tryOnce(attempt, settings.noProgressSeconds);
}

async function tryOnce<T>(attempt: LoadTry<T>, noProgressSeconds: number): Promise<T> {
  const over = new AbortController();
  let limit: ReturnType<typeof setTimeout> | undefined;
  try {
    return await new Promise<T>((resolve, reject) => {
      const progress = (): void => {
        clearTimeout(limit);
        if (over.signal.aborted) return;
        limit = setTimeout(() => reject(new Error(`nothing more arrived for ${noProgressSeconds} s`)), noProgressSeconds * 1000);
      };
      progress();
      attempt(progress, over.signal).then(resolve, reject);
    });
  } finally {
    clearTimeout(limit);
    over.abort();
  }
}

function pause(seconds: number): Promise<void> {
  return new Promise((done) => setTimeout(done, seconds * 1000));
}

/** Downloads a whole file, calling `progress` for every part that arrives. */
export async function download(url: string, progress: () => void, cancelled: AbortSignal): Promise<Blob> {
  const response = await fetch(url, { signal: cancelled });
  if (!response.ok || !response.body) throw new Error(`${url} answered ${response.status}`);
  progress();
  const reader = response.body.getReader();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return new Blob(parts);
    progress();
    parts.push(value);
  }
}
