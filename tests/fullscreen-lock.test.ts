import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FullscreenLock,
  LOCKED_KEY_CODES,
  type FullscreenDocument,
  type FullscreenRoot,
  type KeyboardLock,
} from "../src/render/fullscreenLock";

/** A page whose fullscreen the test controls; `refuse` makes requestFullscreen reject. */
function fakePage(options: { refuse?: boolean } = {}) {
  const listeners: Array<() => void> = [];
  const root: FullscreenRoot & { requests: number } = {
    requests: 0,
    requestFullscreen: () => {
      root.requests += 1;
      if (options.refuse) return Promise.reject(new TypeError("fullscreen refused"));
      doc.fullscreenElement = root as unknown as Element;
      listeners.forEach((l) => l());
      return Promise.resolve();
    },
  };
  const doc: FullscreenDocument & { fullscreenElement: Element | null; exits: number } = {
    fullscreenElement: null,
    exits: 0,
    exitFullscreen: () => {
      doc.exits += 1;
      doc.fullscreenElement = null;
      listeners.forEach((l) => l());
      return Promise.resolve();
    },
    addEventListener: (_type, listener) => listeners.push(listener),
  };
  return { root, doc };
}

function fakeKeyboard(options: { refuse?: boolean } = {}): KeyboardLock & { locks: string[][]; unlocks: number } {
  const keyboard = {
    locks: [] as string[][],
    unlocks: 0,
    lock: (codes?: string[]) => {
      keyboard.locks.push(codes ?? []);
      return options.refuse ? Promise.reject(new DOMException("refused", "InvalidStateError")) : Promise.resolve();
    },
    unlock: () => {
      keyboard.unlocks += 1;
    },
  };
  return keyboard;
}

afterEach(() => vi.restoreAllMocks());

describe("fullscreen and the Keyboard Lock (spec 007a-0 behaviour 3)", () => {
  it("starts windowed and unlocked", () => {
    const { root, doc } = fakePage();
    const screen = new FullscreenLock(doc, root, fakeKeyboard());
    expect(screen.debugLines()).toEqual(["fullscreen: no", "keyboard lock: off"]);
  });

  it("goes fullscreen and locks every key except Esc on the capture click", async () => {
    const { root, doc } = fakePage();
    const keyboard = fakeKeyboard();
    const screen = new FullscreenLock(doc, root, keyboard);
    await screen.enter();
    expect(root.requests).toBe(1);
    expect(keyboard.locks).toHaveLength(1);
    expect(keyboard.locks[0]).toContain("KeyW");
    expect(keyboard.locks[0]).not.toContain("Escape");
    expect(screen.debugLines()).toEqual(["fullscreen: yes", "keyboard lock: on"]);
  });

  it("locks the keys used by browser shortcuts with Ctrl, and never Esc", () => {
    for (const code of ["KeyW", "KeyT", "KeyN", "KeyQ", "Tab", "F5", "ControlLeft", "AltLeft"]) {
      expect(LOCKED_KEY_CODES).toContain(code);
    }
    expect(LOCKED_KEY_CODES).not.toContain("Escape");
    expect(new Set(LOCKED_KEY_CODES).size).toBe(LOCKED_KEY_CODES.length);
  });

  it("leaves fullscreen when the mouse is freed (one Esc does both, reading 4)", async () => {
    const { root, doc } = fakePage();
    const screen = new FullscreenLock(doc, root, fakeKeyboard());
    await screen.enter();
    screen.onMouseFreed();
    expect(doc.exits).toBe(1);
    expect(screen.debugLines()).toEqual(["fullscreen: no", "keyboard lock: off"]);
  });

  it("does nothing when the mouse is freed outside fullscreen", () => {
    const { root, doc } = fakePage();
    const screen = new FullscreenLock(doc, root, fakeKeyboard());
    screen.onMouseFreed();
    expect(doc.exits).toBe(0);
  });

  it("releases the keyboard when fullscreen ends, and locks it again on the next click", async () => {
    const { root, doc } = fakePage();
    const keyboard = fakeKeyboard();
    const screen = new FullscreenLock(doc, root, keyboard);
    await screen.enter();
    await doc.exitFullscreen();
    expect(keyboard.unlocks).toBe(1);
    expect(screen.debugLines()).toEqual(["fullscreen: no", "keyboard lock: off"]);
    await screen.enter();
    expect(keyboard.locks).toHaveLength(2);
    expect(screen.debugLines()).toEqual(["fullscreen: yes", "keyboard lock: on"]);
  });

  it("keeps playing windowed when fullscreen is refused, and never throws (criterion 7)", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { root, doc } = fakePage({ refuse: true });
    const keyboard = fakeKeyboard();
    const screen = new FullscreenLock(doc, root, keyboard);
    await expect(screen.enter()).resolves.toBeUndefined();
    expect(keyboard.locks).toHaveLength(0);
    expect(screen.debugLines()).toEqual(["fullscreen: no", "keyboard lock: off"]);
    expect(warn).toHaveBeenCalled();
  });

  it("goes fullscreen without a lock in browsers with no Keyboard Lock (criterion 7)", async () => {
    const { root, doc } = fakePage();
    const screen = new FullscreenLock(doc, root, undefined);
    await screen.enter();
    expect(screen.debugLines()).toEqual(["fullscreen: yes", "keyboard lock: off"]);
  });

  it("shows the lock off when the browser refuses it, and never throws", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { root, doc } = fakePage();
    const screen = new FullscreenLock(doc, root, fakeKeyboard({ refuse: true }));
    await expect(screen.enter()).resolves.toBeUndefined();
    expect(screen.debugLines()).toEqual(["fullscreen: yes", "keyboard lock: off"]);
    expect(warn).toHaveBeenCalled();
  });

  it("does not ask for fullscreen again while already fullscreen", async () => {
    const { root, doc } = fakePage();
    const screen = new FullscreenLock(doc, root, fakeKeyboard());
    await screen.enter();
    await screen.enter();
    expect(root.requests).toBe(1);
  });
});

describe("only the click that captures the mouse asks for fullscreen (spec 007a-0 reading 6, wording W6)", () => {
  it("asks on a click while the mouse is free", async () => {
    const { root, doc } = fakePage();
    const screen = new FullscreenLock(doc, root, fakeKeyboard());
    await screen.onGameClick(false);
    expect(root.requests).toBe(1);
  });

  it("never asks again on punches while the mouse is captured, even after a refusal", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { root, doc } = fakePage({ refuse: true });
    const screen = new FullscreenLock(doc, root, fakeKeyboard());
    await screen.onGameClick(false);
    await screen.onGameClick(true);
    await screen.onGameClick(true);
    expect(root.requests).toBe(1);
  });
});
