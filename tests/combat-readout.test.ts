import { describe, expect, it } from "vitest";
import { combatDebugLines, hpText } from "../src/sim/combatReadout";
import { initialHealth, takeDamage } from "../src/sim/health";

describe("F3 combat lines (spec 004 item 20, criterion 13)", () => {
  it("shows the Character's HP and Out of Combat state, and the Brute's HP, position and state", () => {
    const brute = { position: { x: 5.4, y: 1.44, z: -3.6 }, hp: 290, maxHp: 300, state: "winding up" as const, windUp: 0.5, feetHeight: 0 };
    const lines = combatDebugLines(takeDamage(initialHealth(), 25), brute, false);
    expect(lines).toEqual([
      "HP: 75 / 100",
      "Out of Combat: no",
      "Brute HP: 290 / 300",
      "Brute position: x 5.40 m, z -3.60 m (x 3.00, z -2.00 body lengths)",
      "Brute state: winding up",
      "Brute spawns: on",
    ]);
  });

  it("says when there is no Brute, and when spawns are paused", () => {
    const lines = combatDebugLines(initialHealth(), null, true);
    expect(lines).toEqual(["HP: 100 / 100", "Out of Combat: yes", "Brute: none", "Brute spawns: paused"]);
  });

  it("the health bar and F3 show the same HP while it regenerates in fractions", () => {
    const health = { ...initialHealth(), hp: 74.4 };
    expect(hpText(health.hp, health.maxHp)).toBe("75 / 100");
    expect(combatDebugLines(health, null, false)[0]).toBe(`HP: ${hpText(health.hp, health.maxHp)}`);
  });

  it("a Character that is still alive never shows 0 HP", () => {
    expect(hpText(0.3, 100)).toBe("1 / 100");
    expect(hpText(0, 100)).toBe("0 / 100");
  });
});
