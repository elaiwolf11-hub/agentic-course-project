import { describe, expect, it } from "vitest";
import { KeyboardInput } from "../src/render/keyboardInput";

type Handler = (event: Partial<KeyboardEvent>) => void;

/** A stand-in for `window` that lets the test fire key events. */
function fakeWindow() {
  const handlers = new Map<string, Handler[]>();
  const target = {
    addEventListener: (type: string, handler: Handler) => handlers.set(type, [...(handlers.get(type) ?? []), handler]),
  };
  const fire = (type: string, event: Partial<KeyboardEvent>) =>
    (handlers.get(type) ?? []).forEach((h) => h({ repeat: false, ctrlKey: false, metaKey: false, preventDefault: () => undefined, ...event }));
  return { window: target as unknown as Window, fire };
}

describe("keyboard input with browser shortcuts (spec 007a-0 reading 5)", () => {
  it("still moves, jumps and dashes on plain key presses", () => {
    const { window, fire } = fakeWindow();
    const keys = new KeyboardInput(window);
    fire("keydown", { code: "KeyW" });
    fire("keydown", { code: "Space" });
    fire("keydown", { code: "ShiftLeft" });
    const input = keys.read(0);
    expect(input.forward).toBe(true);
    expect(input.jump).toBe(true);
    expect(input.dash).toBe(true);
  });

  it("keeps a key held before Ctrl was pressed", () => {
    const { window, fire } = fakeWindow();
    const keys = new KeyboardInput(window);
    fire("keydown", { code: "KeyW" });
    fire("keydown", { code: "ControlLeft", ctrlKey: true });
    expect(keys.read(0).forward).toBe(true);
  });
});

describe("Ctrl does not block movement (spec 007a-3)", () => {
  it("moves on Ctrl then W, A, S or D (criterion 1)", () => {
    const { window, fire } = fakeWindow();
    const keys = new KeyboardInput(window, () => true);
    fire("keydown", { code: "ControlLeft", ctrlKey: true });
    for (const code of ["KeyW", "KeyA", "KeyS", "KeyD"]) fire("keydown", { code, ctrlKey: true });
    const input = keys.read(0);
    expect([input.forward, input.left, input.back, input.right]).toEqual([true, true, true, true]);
  });

  it("dashes with Ctrl held, but Ctrl+Space does not jump (criterion 2, reading 8)", () => {
    const { window, fire } = fakeWindow();
    const keys = new KeyboardInput(window, () => true);
    fire("keydown", { code: "ControlRight", ctrlKey: true });
    fire("keydown", { code: "Space", ctrlKey: true });
    fire("keydown", { code: "ShiftLeft", ctrlKey: true });
    const input = keys.read(0);
    expect([input.jump, input.dash]).toEqual([false, true]);
  });

  it("still jumps on a Space pressed before Ctrl (reading 8)", () => {
    const { window, fire } = fakeWindow();
    const keys = new KeyboardInput(window, () => true);
    fire("keydown", { code: "Space" });
    fire("keydown", { code: "ControlLeft", ctrlKey: true });
    expect(keys.read(0).jump).toBe(true);
  });

  it("does not jump when Ctrl is released while a Ctrl+Space press is still held (reading 15)", () => {
    const { window, fire } = fakeWindow();
    const keys = new KeyboardInput(window, () => true);
    fire("keydown", { code: "ControlLeft", ctrlKey: true });
    fire("keydown", { code: "Space", ctrlKey: true });
    expect(keys.read(0).jump).toBe(false);
    fire("keyup", { code: "ControlLeft" });
    fire("keydown", { code: "Space", repeat: true });
    expect(keys.read(0).jump).toBe(false);
  });

  it("keeps running when Ctrl is pressed and released while W is held (criterion 3)", () => {
    const { window, fire } = fakeWindow();
    const keys = new KeyboardInput(window, () => true);
    fire("keydown", { code: "KeyW" });
    fire("keydown", { code: "ControlLeft", ctrlKey: true });
    expect(keys.read(0).forward).toBe(true);
    fire("keyup", { code: "ControlLeft" });
    expect(keys.read(0).forward).toBe(true);
  });

  it("stops when W is released with Ctrl still held", () => {
    const { window, fire } = fakeWindow();
    const keys = new KeyboardInput(window, () => true);
    fire("keydown", { code: "ControlLeft", ctrlKey: true });
    fire("keydown", { code: "KeyW", ctrlKey: true });
    fire("keyup", { code: "KeyW", ctrlKey: true });
    expect(keys.read(0).forward).toBe(false);
  });

  it("moves on Ctrl+W while the mouse is free too", () => {
    const { window, fire } = fakeWindow();
    const keys = new KeyboardInput(window, () => false);
    fire("keydown", { code: "KeyW", ctrlKey: true });
    expect(keys.read(0).forward).toBe(true);
  });
});

describe("Ctrl plus a key does nothing in the browser while the mouse is captured (spec 007a-0 ruling on Ctrl+A)", () => {
  function pressCounting(captured: boolean, event: Partial<KeyboardEvent>): number {
    const { window, fire } = fakeWindow();
    new KeyboardInput(window, () => captured);
    let prevented = 0;
    fire("keydown", { ...event, preventDefault: () => { prevented += 1; } });
    return prevented;
  }

  it("blocks the browser's own action for Ctrl+A, Ctrl+S and Cmd+P while captured", () => {
    expect(pressCounting(true, { code: "KeyA", ctrlKey: true })).toBe(1);
    expect(pressCounting(true, { code: "KeyS", ctrlKey: true })).toBe(1);
    expect(pressCounting(true, { code: "KeyP", metaKey: true })).toBe(1);
  });

  it("blocks Ctrl+W and Ctrl+Space once each while captured (spec 007a-3 criterion 4)", () => {
    expect(pressCounting(true, { code: "KeyW", ctrlKey: true })).toBe(1);
    expect(pressCounting(true, { code: "Space", ctrlKey: true })).toBe(1);
  });

  it("leaves browser shortcuts alone while the mouse is free", () => {
    expect(pressCounting(false, { code: "KeyA", ctrlKey: true })).toBe(0);
  });

  it("leaves plain keys and Esc to the browser", () => {
    expect(pressCounting(true, { code: "KeyW" })).toBe(0);
    expect(pressCounting(true, { code: "Escape" })).toBe(0);
  });
});
