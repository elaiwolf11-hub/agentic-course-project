/** Spec 007c v3 behaviour 3, criterion 6 and reading 11: the super menu grows with the window, Space row last. */
import { describe, expect, it } from "vitest";
import html from "../index.html?raw";
import { getMoveStats } from "../src/sim/spiritConfig";
import { SUPER_MENU_BASE_HEIGHT, SUPER_MENU_WINDOW_SHARE, superMenuScale } from "../src/render/kiView";

const FEET_BEAM_STATS = getMoveStats("feetBeam");

describe("super menu size", () => {
  it("is about a sixth of the window's height", () => {
    expect(SUPER_MENU_WINDOW_SHARE).toBeCloseTo(1 / 6);
    for (const height of [600, 900, 1080, 1440]) {
      expect(superMenuScale(height) * SUPER_MENU_BASE_HEIGHT).toBeCloseTo(height / 6);
    }
  });

  it("is bigger in a bigger window", () => {
    expect(superMenuScale(1440)).toBeGreaterThan(superMenuScale(720));
  });

  it("base height matches the menu's four rows in index.html (22 px rows, 5 px gaps)", () => {
    expect(SUPER_MENU_BASE_HEIGHT).toBe(4 * 22 + 3 * 5);
  });
});

describe("super menu rows", () => {
  const menu = html.slice(html.indexOf('<div id="super-menu"'), html.indexOf('<div id="run-over"'));
  const rows = menu.split('<div class="super-row').slice(1);

  it("lists energy wave, Empty, Empty, then the Space row last", () => {
    expect(rows).toHaveLength(4);
    expect(rows[0]).toContain("Energy wave");
    expect(rows[1]).toContain("Empty");
    expect(rows[2]).toContain("Empty");
    expect(rows[3]).toContain('title="Ctrl + Space"');
  });

  it("the Space row is the feet beam, live like the wave row, showing its ki drain per second", () => {
    expect(rows[3]).toMatch(/^ pill">/);
    expect(rows[3]).toContain("<span>Feet beam</span>");
    expect(rows[3]).toContain(`<span class="super-cost">${FEET_BEAM_STATS.drain}/s</span>`);
    expect(rows[3]).not.toContain("soon");
  });
});
