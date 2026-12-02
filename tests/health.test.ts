import { describe, expect, it } from "vitest";
import {
  CHARACTER_MAX_HP,
  OUT_OF_COMBAT_DELAY,
  REGEN_PER_SECOND,
} from "../src/sim/combatConfig";
import { dealtDamage, initialHealth, isOutOfCombat, takeDamage, tickHealth, tickRecentDamage } from "../src/sim/health";

function tick(state: ReturnType<typeof initialHealth>, seconds: number, step = 0.1) {
  let s = state;
  for (let t = 0; t < seconds - 1e-9; t += step) s = tickHealth(s, step);
  return s;
}

describe("Character health (spec 004 items 4-5)", () => {
  it("starts full at 100 HP and Out of Combat", () => {
    const h = initialHealth();
    expect(h.hp).toBe(100);
    expect(CHARACTER_MAX_HP).toBe(100);
    expect(isOutOfCombat(h)).toBe(true);
  });

  it("drops by the damage taken and never below 0", () => {
    expect(takeDamage(initialHealth(), 25).hp).toBe(75);
    expect(takeDamage(initialHealth(), 250).hp).toBe(0);
  });

  it("does not heal for 15 s after taking damage", () => {
    expect(OUT_OF_COMBAT_DELAY).toBe(15);
    const hurt = takeDamage(initialHealth(), 40);
    expect(isOutOfCombat(hurt)).toBe(false);
    const later = tick(hurt, 14.9);
    expect(later.hp).toBe(60);
    expect(isOutOfCombat(later)).toBe(false);
  });

  it("heals 5 HP per second once Out of Combat, and stops at 100", () => {
    expect(REGEN_PER_SECOND).toBe(5);
    const hurt = takeDamage(initialHealth(), 40);
    const healing = tick(hurt, 17);
    expect(isOutOfCombat(healing)).toBe(true);
    // 2 s of healing at 5 HP/s, give or take one 0.1 s step.
    expect(healing.hp).toBeGreaterThanOrEqual(69);
    expect(healing.hp).toBeLessThanOrEqual(70.01);
    expect(tick(hurt, 60).hp).toBe(100);
  });

  it("dealing damage also ends Out of Combat and stops the healing", () => {
    const healing = tick(takeDamage(initialHealth(), 40), 16);
    const fighting = dealtDamage(healing);
    expect(isOutOfCombat(fighting)).toBe(false);
    expect(tick(fighting, 5).hp).toBe(fighting.hp);
  });

  it("taking damage during the healing stops it", () => {
    const healing = tick(takeDamage(initialHealth(), 40), 16);
    const hitAgain = takeDamage(healing, 5);
    expect(tick(hitAgain, 5).hp).toBe(hitAgain.hp);
  });
});

describe("recent damage strip (spec 004 item 4)", () => {
  it("stays at the old value right after a hit, then shrinks down to the new value", () => {
    let trail = 100;
    trail = tickRecentDamage(trail, 75, 0.1);
    expect(trail).toBeGreaterThan(90);
    for (let i = 0; i < 30; i++) trail = tickRecentDamage(trail, 75, 0.1);
    expect(trail).toBe(75);
  });

  it("jumps straight up when health rises", () => {
    expect(tickRecentDamage(50, 80, 0.1)).toBe(80);
  });
});
