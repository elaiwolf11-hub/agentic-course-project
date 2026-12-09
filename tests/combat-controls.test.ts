import { afterEach, describe, expect, it, vi } from "vitest";
import { CombatControls } from "../src/render/combatControls";

type Handler = (event: Partial<MouseEvent & KeyboardEvent>) => void;

/** A stand-in for an element or `window` that lets the test fire events. */
function fakeTarget() {
  const handlers = new Map<string, Handler[]>();
  const target = {
    addEventListener: (type: string, handler: Handler) => handlers.set(type, [...(handlers.get(type) ?? []), handler]),
  };
  const fire = (type: string, event: Partial<MouseEvent & KeyboardEvent>) =>
    (handlers.get(type) ?? []).forEach((h) =>
      h({ repeat: false, ctrlKey: false, metaKey: false, preventDefault: () => undefined, ...event }),
    );
  return { target, fire };
}

/** Combat controls on a canvas that holds the (fake) pointer lock. */
function capturedControls() {
  const canvas = fakeTarget();
  const keys = fakeTarget();
  vi.stubGlobal("document", { pointerLockElement: canvas.target });
  const controls = new CombatControls(canvas.target as unknown as HTMLElement, keys.target as unknown as Window);
  return { controls, click: canvas.fire, key: keys.fire };
}

const AIM = { x: 0, y: 0, z: 1 } as never;

describe("Ctrl + left click is kept for 007b (spec 007a-3 v3 reading 14)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("left click alone still punches", () => {
    const { controls, click } = capturedControls();
    click("mousedown", { button: 0 });
    expect(controls.read(0, AIM).punch).toBe(true);
  });

  it("left click with Ctrl held does not punch", () => {
    const { controls, click } = capturedControls();
    click("mousedown", { button: 0, ctrlKey: true });
    expect(controls.read(0, AIM).punch).toBe(false);
  });

  it("left click with Cmd held does not punch (reading 13: Cmd counts as Ctrl)", () => {
    const { controls, click } = capturedControls();
    click("mousedown", { button: 0, metaKey: true });
    expect(controls.read(0, AIM).punch).toBe(false);
  });

  it("Ctrl counts at button down (reading 17)", () => {
    // Ctrl down, button down, Ctrl up, button up: no punch.
    const first = capturedControls();
    first.key("keydown", { code: "ControlLeft", ctrlKey: true });
    first.click("mousedown", { button: 0, ctrlKey: true });
    first.key("keyup", { code: "ControlLeft" });
    first.click("mouseup", { button: 0 });
    expect(first.controls.read(0, AIM).punch).toBe(false);
    vi.unstubAllGlobals();
    // Button down, Ctrl down, button up: the punch happens.
    const second = capturedControls();
    second.click("mousedown", { button: 0 });
    second.key("keydown", { code: "ControlLeft", ctrlKey: true });
    second.click("mouseup", { button: 0, ctrlKey: true });
    expect(second.controls.read(0, AIM).punch).toBe(true);
  });

  it("right click with Ctrl held still slashes (not ruled, unchanged)", () => {
    const { controls, click } = capturedControls();
    click("mousedown", { button: 2, ctrlKey: true });
    expect(controls.read(0, AIM).slash).toBe(true);
  });

  it("Ctrl+Delete still erases the Brute (reading 6)", () => {
    const { controls, key } = capturedControls();
    key("keydown", { code: "Delete", ctrlKey: true });
    expect(controls.read(0, AIM).erase).toBe(true);
  });
});
