import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { download, loadWithRetries, MODEL_LOAD_SETTINGS, type LoadTry } from "../src/render/modelLoad";

const SETTINGS = { noProgressSeconds: 20, retryWaitSeconds: [2, 4, 8] };

/** Follows a load without leaving its rejection unhandled. */
function follow<T>(load: Promise<T>): { result: () => unknown } {
  let result: unknown = "still loading";
  load.then(
    (value) => (result = value),
    (error: unknown) => (result = error),
  );
  return { result: () => result };
}

const seconds = (s: number): Promise<unknown> => vi.advanceTimersByTimeAsync(s * 1000);

describe("spec 008b reading 8: loading and failing", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("keeps the numbers in one place: 20 s without progress, then 3 retries", () => {
    expect(MODEL_LOAD_SETTINGS.noProgressSeconds).toBeGreaterThan(0);
    expect(MODEL_LOAD_SETTINGS.retryWaitSeconds).toHaveLength(3);
  });

  it("a first try that works needs no second one", async () => {
    const attempt = vi.fn(() => Promise.resolve("model"));
    expect(await loadWithRetries(attempt, SETTINGS)).toBe("model");
    expect(attempt).toHaveBeenCalledTimes(1);
  });

  it("tries again by itself after 2, 4 and 8 s, then fails with the last error", async () => {
    let tries = 0;
    const attempt = vi.fn(() => Promise.reject(new Error(`try ${++tries}`)));
    const load = follow(loadWithRetries(attempt, SETTINGS));
    for (const [wait, before] of [[2, 1], [4, 2], [8, 3]] as const) {
      await seconds(wait - 0.1);
      expect(attempt).toHaveBeenCalledTimes(before);
      expect(load.result()).toBe("still loading");
      await seconds(0.1);
      expect(attempt).toHaveBeenCalledTimes(before + 1);
    }
    await seconds(0);
    expect(load.result()).toEqual(new Error("try 4"));
    await seconds(60);
    expect(attempt).toHaveBeenCalledTimes(4);
  });

  it("a retry that works gives the model", async () => {
    const attempt = vi.fn<LoadTry<string>>().mockRejectedValueOnce(new Error("broken")).mockResolvedValue("model");
    const load = follow(loadWithRetries(attempt, SETTINGS));
    await seconds(2);
    expect(load.result()).toBe("model");
  });

  it("a try without progress fails after 20 s, and its downloads are cancelled", async () => {
    const signals: AbortSignal[] = [];
    const attempt: LoadTry<string> = (_progress, cancelled) => {
      signals.push(cancelled);
      return new Promise(() => undefined);
    };
    follow(loadWithRetries(attempt, SETTINGS));
    await seconds(19.9);
    expect(signals.map((s) => s.aborted)).toEqual([false]);
    await seconds(0.1);
    expect(signals.map((s) => s.aborted)).toEqual([true]);
    await seconds(2);
    expect(signals.map((s) => s.aborted)).toEqual([true, false]);
  });

  it("a slow download that keeps moving is never cut off", async () => {
    const attempt = vi.fn<LoadTry<string>>(async (progress) => {
      for (let i = 0; i < 10; i++) {
        await new Promise((done) => setTimeout(done, 19_000));
        progress();
      }
      return "model";
    });
    const load = follow(loadWithRetries(attempt, SETTINGS));
    await seconds(190);
    expect(load.result()).toBe("model");
    expect(attempt).toHaveBeenCalledTimes(1);
  });
});

describe("spec 008b reading 8: progress is any part arriving", () => {
  afterEach(() => void vi.unstubAllGlobals());

  it("a download reports every part and gives the whole file", async () => {
    const body = new ReadableStream({
      start(c) {
        c.enqueue(new Uint8Array([1, 2]));
        c.enqueue(new Uint8Array([3]));
        c.close();
      },
    });
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response(body))));
    const progress = vi.fn();
    const file = await download("a.glb", progress, new AbortController().signal);
    expect([...new Uint8Array(await file.arrayBuffer())]).toEqual([1, 2, 3]);
    expect(progress.mock.calls.length).toBeGreaterThanOrEqual(2);
  });

  it("a missing file fails", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response("", { status: 404 }))));
    await expect(download("a.glb", () => undefined, new AbortController().signal)).rejects.toThrow("404");
  });
});
