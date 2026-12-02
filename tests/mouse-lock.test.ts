import { describe, expect, it, vi } from "vitest";
import { lockMouse, type LockableElement } from "../src/render/mouseLock";

type LockResult = Promise<void> | undefined;

function fakeElement(...results: Array<() => LockResult>): LockableElement & { calls: unknown[] } {
  const calls: unknown[] = [];
  let index = 0;
  return {
    calls,
    requestPointerLock: (options?: { unadjustedMovement?: boolean }) => {
      calls.push(options);
      const next = results[Math.min(index, results.length - 1)];
      index += 1;
      return next();
    },
  };
}

const notSupported = (): Promise<void> => Promise.reject(new DOMException("raw input not supported", "NotSupportedError"));

describe("mouse lock (camera snap fix)", () => {
  it("asks for raw mouse input first, which avoids Chrome's fake mouse jumps on Windows", async () => {
    const element = fakeElement(() => Promise.resolve());
    await lockMouse(element);
    expect(element.calls).toEqual([{ unadjustedMovement: true }]);
  });

  it("falls back to a plain lock when the browser has no raw input", async () => {
    const element = fakeElement(notSupported, () => Promise.resolve());
    await lockMouse(element);
    expect(element.calls).toEqual([{ unadjustedMovement: true }, undefined]);
  });

  it("does not lock twice on browsers that ignore the option and return nothing", async () => {
    const element = fakeElement(() => undefined);
    await lockMouse(element);
    expect(element.calls).toEqual([{ unadjustedMovement: true }]);
  });

  it("never throws, even when the plain lock is refused too", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const element = fakeElement(notSupported, () => Promise.reject(new DOMException("refused", "SecurityError")));
    await expect(lockMouse(element)).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});
