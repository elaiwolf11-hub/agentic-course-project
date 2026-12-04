import { describe, expect, it } from "vitest";
import { combatDebugLines, hpText } from "../src/sim/combatReadout";
import { initialHealth, takeDamage } from "../src/sim/health";

describe("F3 combat lines (spec 004 item 20, criterion 13)", () => {
  it("shows the Character's HP and Out of Combat state, and the Brute's HP, position and state", () => {
    const brute = { position: { x: 5.4, y: 1.44, z: -3.6 }, hp: 290, maxHp: 300, state: "winding up" as const, windUp: 0.5, feetHeight: 2.88 };
    const lines = combatDebugLines(takeDamage(initialHealth(), 25), brute, false, true);
    expect(lines).toEqual([
      "HP: 75 / 100",
      "Out of Combat: no",
      "pinned: yes",
      "Brute HP: 290 / 300",
      "Brute position: x 5.40 m, z -3.60 m (x 3.00, z -2.00 body lengths)",
      "Brute feet height: 2.88 m (1.60 body lengths)",
      "Brute state: winding up",
      "Brute spawns: on",
    ]);
  });

  it("says when there is no Brute, and when spawns are paused", () => {
    const lines = combatDebugLines(initialHealth(), null, true, false);
    expect(lines).toEqual(["HP: 100 / 100", "Out of Combat: yes", "pinned: no", "Brute: none", "Brute spawns: paused"]);
  });

  it("the health bar and F3 show the same HP while it regenerates in fractions", () => {
    const health = { ...initialHealth(), hp: 74.4 };
    expect(hpText(health.hp, health.maxHp)).toBe("75 / 100");
    expect(combatDebugLines(health, null, false, false)[0]).toBe(`HP: ${hpText(health.hp, health.maxHp)}`);
  });

  it("shows the new Brute states by name (spec 005 item 16)", () => {
    for (const state of ["leaping", "noticing"] as const) {
      const brute = { position: { x: 0, y: 1.44, z: 0 }, hp: 300, maxHp: 300, state, windUp: 0, feetHeight: 0 };
      expect(combatDebugLines(initialHealth(), brute, false, false)).toContain(`Brute state: ${state}`);
    }
  });

  it("a Brute standing on the ground reads 0.00, never -0.00", () => {
    const brute = { position: { x: 0, y: 1.44, z: 0 }, hp: 300, maxHp: 300, state: "chasing" as const, windUp: 0, feetHeight: -0.002 };
    expect(combatDebugLines(initialHealth(), brute, false, false)).toContain("Brute feet height: 0.00 m (0.00 body lengths)");
  });

  it("a Character that is still alive never shows 0 HP", () => {
    expect(hpText(0.3, 100)).toBe("1 / 100");
    expect(hpText(0, 100)).toBe("0 / 100");
  });
});
