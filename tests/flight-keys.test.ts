import { describe, expect, it } from "vitest";
import { KeyboardInput } from "../src/render/keyboardInput";

type Handler = (event: Partial<KeyboardEvent>) => void;

/** A stand-in for `window` that lets the test fire key events (as in keyboard-input.test.ts). */
function fakeWindow() {
  const handlers = new Map<string, Handler[]>();
  const target = {
    addEventListener: (type: string, handler: Handler) => handlers.set(type, [...(handlers.get(type) ?? []), handler]),
  };
  const fire = (type: string, event: Partial<KeyboardEvent>) =>
    (handlers.get(type) ?? []).forEach((h) => h({ repeat: false, ctrlKey: false, metaKey: false, preventDefault: () => undefined, ...event }));
  return { window: target as unknown as Window, fire };
}

describe("spec 014: the Flight keys", () => {
  it("F is one press: it counts for one step only", () => {
    const { window, fire } = fakeWindow();
    const keys = new KeyboardInput(window);
    fire("keydown", { code: "KeyF" });
    expect(keys.read(0).flight).toBe(true);
    expect(keys.read(0).flight).toBe(false);
  });

  it("Space, X and Shift are held keys for Flight: up, down and fast", () => {
    const { window, fire } = fakeWindow();
    const keys = new KeyboardInput(window);
    fire("keydown", { code: "Space" });
    fire("keydown", { code: "KeyX" });
    fire("keydown", { code: "ShiftLeft" });
    keys.read(0);
    const held = keys.read(0);
    expect([held.up, held.down, held.fast]).toEqual([true, true, true]);
    fire("keyup", { code: "Space" });
    fire("keyup", { code: "KeyX" });
    fire("keyup", { code: "ShiftLeft" });
    const released = keys.read(0);
    expect([released.up, released.down, released.fast]).toEqual([false, false, false]);
  });

  it("the step's input carries where the camera looks, up and down too", () => {
    const { window } = fakeWindow();
    const read = new KeyboardInput(window).read(0.5, -0.3);
    expect([read.yaw, read.pitch]).toEqual([0.5, -0.3]);
  });

  it("Ctrl + Space is the feet beam, not up (reading 4)", () => {
    const { window, fire } = fakeWindow();
    const keys = new KeyboardInput(window);
    fire("keydown", { code: "ControlLeft", ctrlKey: true });
    fire("keydown", { code: "Space", ctrlKey: true });
    expect(keys.read(0).up).toBe(false);
  });

  it("Ctrl + F stays free: it does not start Flight (U4 A)", () => {
    const { window, fire } = fakeWindow();
    const keys = new KeyboardInput(window);
    fire("keydown", { code: "ControlLeft", ctrlKey: true });
    fire("keydown", { code: "KeyF", ctrlKey: true });
    expect(keys.read(0).flight).toBe(false);
  });

  it("a held F repeating does not toggle Flight again", () => {
    const { window, fire } = fakeWindow();
    const keys = new KeyboardInput(window);
    fire("keydown", { code: "KeyF" });
    keys.read(0);
    fire("keydown", { code: "KeyF", repeat: true });
    expect(keys.read(0).flight).toBe(false);
  });
});
