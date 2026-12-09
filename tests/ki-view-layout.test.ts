/** Spec 007b reading 16 (W7): the whole super menu sits higher on screen than the top of the hint line. */
import { describe, expect, it } from "vitest";
import { SUPER_MENU_GAP, SUPER_MENU_MIN_BOTTOM, superMenuBottom } from "../src/render/kiView";

describe("super menu above the hint line (spec 007b W7)", () => {
  it("lifts the menu's bottom edge above a hint that wraps to three lines", () => {
    // A 720 px window with the hint's box starting at 643 px (the tester's round 1 evidence).
    const bottom = superMenuBottom(643, 720);
    expect(720 - bottom).toBeLessThan(643);
    expect(bottom).toBe(720 - 643 + SUPER_MENU_GAP);
  });

  it("never goes lower than its usual place for a short hint", () => {
    expect(superMenuBottom(700, 720)).toBe(SUPER_MENU_MIN_BOTTOM);
  });
});
