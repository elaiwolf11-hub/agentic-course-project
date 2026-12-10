/** Spec 007c reading 6: Ctrl + Space (or Cmd + Space) is one feet blast per press, read on key-down. */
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

describe("feet blast key", () => {
  it("Ctrl + Space is one feet blast per press; a held key's repeats fire nothing", () => {
    const { window, fire } = fakeWindow();
    const keys = new KiKeys(window);
    fire("keydown", { code: "ControlLeft", ctrlKey: true });
    fire("keydown", { code: "Space", ctrlKey: true });
    expect(keys.read().feetBlast).toBe(true);
    expect(keys.read().feetBlast).toBe(false);
    fire("keydown", { code: "Space", ctrlKey: true, repeat: true });
    expect(keys.read().feetBlast).toBe(false);
  });

  it("Cmd + Space counts as Ctrl + Space", () => {
    const { window, fire } = fakeWindow();
    const keys = new KiKeys(window);
    fire("keydown", { code: "Space", metaKey: true });
    expect(keys.read().feetBlast).toBe(true);
  });

  it("plain Space is the jump, not the feet blast", () => {
    const { window, fire } = fakeWindow();
    const keys = new KiKeys(window);
    fire("keydown", { code: "Space" });
    expect(keys.read().feetBlast).toBe(false);
  });

  it("a press lost to a window blur fires nothing", () => {
    const { window, fire } = fakeWindow();
    const keys = new KiKeys(window);
    fire("keydown", { code: "Space", ctrlKey: true });
    fire("blur");
    expect(keys.read().feetBlast).toBe(false);
  });
});
