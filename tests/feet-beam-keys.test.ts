/** Spec 007c v3 reading 5: Ctrl + Space starts the feet beam on a key-down, and it is held until Space or Ctrl goes up. */
import { describe, expect, it } from "vitest";
import { KiKeys } from "../src/render/kiKeys";

type Handler = (event: Partial<KeyboardEvent>) => void;

function fakeWindow() {
  const handlers = new Map<string, Handler[]>();
  const target = {
    addEventListener: (type: string, handler: Handler) => handlers.set(type, [...(handlers.get(type) ?? []), handler]),
  };
  const fire = (type: string, event: Partial<KeyboardEvent> = {}) =>
    (handlers.get(type) ?? []).forEach((h) => h({ repeat: false, ctrlKey: false, metaKey: false, preventDefault: () => undefined, ...event }));
  return { window: target as unknown as Window, fire };
}

function pressCtrlSpace() {
  const w = fakeWindow();
  const keys = new KiKeys(w.window);
  w.fire("keydown", { code: "ControlLeft", ctrlKey: true });
  w.fire("keydown", { code: "Space", ctrlKey: true });
  return { keys, fire: w.fire };
}

describe("feet beam keys", () => {
  it("a Ctrl + Space key-down is one press, then held while both keys stay down", () => {
    const { keys, fire } = pressCtrlSpace();
    expect(keys.read()).toMatchObject({ feetBeamPressed: true, feetBeamHeld: true });
    fire("keydown", { code: "Space", ctrlKey: true, repeat: true });
    expect(keys.read()).toMatchObject({ feetBeamPressed: false, feetBeamHeld: true });
  });

  it("letting go of Space ends the hold", () => {
    const { keys, fire } = pressCtrlSpace();
    keys.read();
    fire("keyup", { code: "Space", ctrlKey: true });
    expect(keys.read().feetBeamHeld).toBe(false);
  });

  it("letting go of Ctrl ends the hold, and Ctrl again with Space still down does not start it", () => {
    const { keys, fire } = pressCtrlSpace();
    keys.read();
    fire("keyup", { code: "ControlLeft" });
    expect(keys.read().feetBeamHeld).toBe(false);
    fire("keydown", { code: "ControlLeft", ctrlKey: true });
    fire("keydown", { code: "Space", ctrlKey: true, repeat: true });
    expect(keys.read()).toMatchObject({ feetBeamPressed: false, feetBeamHeld: false });
  });

  it("Space held before Ctrl starts nothing until Space is pressed again", () => {
    const { window, fire } = fakeWindow();
    const keys = new KiKeys(window);
    fire("keydown", { code: "Space" });
    fire("keydown", { code: "ControlLeft", ctrlKey: true });
    expect(keys.read()).toMatchObject({ feetBeamPressed: false, feetBeamHeld: false });
    fire("keyup", { code: "Space", ctrlKey: true });
    fire("keydown", { code: "Space", ctrlKey: true });
    expect(keys.read()).toMatchObject({ feetBeamPressed: true, feetBeamHeld: true });
  });

  it("Cmd + Space counts as Ctrl + Space", () => {
    const { window, fire } = fakeWindow();
    const keys = new KiKeys(window);
    fire("keydown", { code: "MetaLeft", metaKey: true });
    fire("keydown", { code: "Space", metaKey: true });
    expect(keys.read().feetBeamHeld).toBe(true);
  });

  it("losing focus ends the hold", () => {
    const { keys, fire } = pressCtrlSpace();
    fire("blur");
    expect(keys.read()).toMatchObject({ feetBeamPressed: false, feetBeamHeld: false });
  });

  it("a press and release between two steps still counts as a press", () => {
    const { keys, fire } = pressCtrlSpace();
    fire("keyup", { code: "Space", ctrlKey: true });
    expect(keys.read()).toMatchObject({ feetBeamPressed: true, feetBeamHeld: false });
  });
});
