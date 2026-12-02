import { describe, expect, it } from "vitest";
import { BEST_TIME_KEY, loadBestTime, saveBestTime, type BestTimeStorage } from "../src/render/bestTimeStore";

class MemoryStorage implements BestTimeStorage {
  readonly items = new Map<string, string>();
  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.items.set(key, value);
  }
  removeItem(key: string): void {
    this.items.delete(key);
  }
}

class BrokenStorage implements BestTimeStorage {
  getItem(): string | null {
    throw new Error("storage blocked");
  }
  setItem(): void {
    throw new Error("storage blocked");
  }
  removeItem(): void {
    throw new Error("storage blocked");
  }
}

describe("spec 003: saving the best time in the browser", () => {
  it("a saved best time comes back after a reload (AC8)", () => {
    const storage = new MemoryStorage();
    saveBestTime(() => storage, 31.25);
    expect(loadBestTime(() => storage)).toBe(31.25);
  });

  it("clearing the best time removes it, so it loads as empty (AC11)", () => {
    const storage = new MemoryStorage();
    saveBestTime(() => storage, 31.25);
    saveBestTime(() => storage, null);
    expect(storage.items.has(BEST_TIME_KEY)).toBe(false);
    expect(loadBestTime(() => storage)).toBeNull();
  });

  it("a damaged saved value loads as empty", () => {
    const storage = new MemoryStorage();
    storage.setItem(BEST_TIME_KEY, "not a time");
    expect(loadBestTime(() => storage)).toBeNull();
  });

  it("blocked storage does not break the game: loads as empty, saving is skipped", () => {
    expect(loadBestTime(() => new BrokenStorage())).toBeNull();
    expect(() => saveBestTime(() => new BrokenStorage(), 12)).not.toThrow();
  });

  it("storage that cannot even be reached (window.localStorage throws) does not break the game", () => {
    const unreachable = (): BestTimeStorage => {
      throw new Error("SecurityError: access denied");
    };
    expect(loadBestTime(unreachable)).toBeNull();
    expect(() => saveBestTime(unreachable, 12)).not.toThrow();
  });
});
