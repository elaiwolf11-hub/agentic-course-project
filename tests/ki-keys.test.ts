/** Spec 007b (DRAFT): Q (ki blast), C (charge) and Ctrl (super menu) as the keyboard gives them. */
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

describe("ki keys", () => {
  it("Q is one ki blast per press, also with Ctrl held (spec v4 reading 6); a held key's repeats fire nothing", () => {
    const { window, fire } = fakeWindow();
    const keys = new KiKeys(window);
    fire("keydown", { code: "KeyQ" });
    expect(keys.read().kiBlast).toBe(true);
    expect(keys.read().kiBlast).toBe(false);
    fire("keydown", { code: "KeyQ", repeat: true });
    expect(keys.read().kiBlast).toBe(false);
    fire("keydown", { code: "KeyQ", ctrlKey: true });
    expect(keys.read().kiBlast).toBe(true);
  });

  it("C charges while held, until it is released or the window loses focus", () => {
    const { window, fire } = fakeWindow();
    const keys = new KiKeys(window);
    fire("keydown", { code: "KeyC" });
    expect(keys.read().charge).toBe(true);
    expect(keys.read().charge).toBe(true);
    fire("keyup", { code: "KeyC" });
    expect(keys.read().charge).toBe(false);
    fire("keydown", { code: "KeyC" });
    fire("blur");
    expect(keys.read().charge).toBe(false);
  });

  it("the super menu is open while either Ctrl is held", () => {
    const { window, fire } = fakeWindow();
    const keys = new KiKeys(window);
    expect(keys.superMenuOpen).toBe(false);
    fire("keydown", { code: "ControlLeft", ctrlKey: true });
    expect(keys.superMenuOpen).toBe(true);
    fire("keyup", { code: "ControlLeft" });
    expect(keys.superMenuOpen).toBe(false);
    fire("keydown", { code: "ControlRight", ctrlKey: true });
    fire("blur");
    expect(keys.superMenuOpen).toBe(false);
  });

  it("Cmd counts as Ctrl for the super menu (spec 007a-3 reading 13)", () => {
    const { window, fire } = fakeWindow();
    const keys = new KiKeys(window);
    fire("keydown", { code: "MetaLeft", metaKey: true });
    expect(keys.superMenuOpen).toBe(true);
    fire("keydown", { code: "KeyW", metaKey: true });
    expect(keys.superMenuOpen).toBe(true);
    fire("keyup", { code: "MetaLeft" });
    expect(keys.superMenuOpen).toBe(false);
    fire("keydown", { code: "MetaRight", metaKey: true });
    expect(keys.superMenuOpen).toBe(true);
  });
});
