/** Spec 007a behaviours 1 and 2 as plain logic: the combo chain, the knock-away and its finisher. */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { getMoveStats } from "../src/sim/spiritConfig";
import { initialSpiritMoves, stepSpiritMoves, type SpiritMovesState, type SpiritStrike } from "../src/sim/spiritMoves";

const BLOW_STATS = getMoveStats("blow");
const KNOCK_AWAY_STATS = getMoveStats("knockAway");
const FINISHER_STATS = getMoveStats("finisher");

interface Clicks {
  readonly left?: boolean;
  readonly right?: boolean;
  readonly canAct?: boolean;
}

/** One fixed step with these clicks; returns the new state and what was thrown. */
function step(state: SpiritMovesState, clicks: Clicks = {}): { state: SpiritMovesState; strikes: readonly SpiritStrike[] } {
  return stepSpiritMoves(state, { left: clicks.left ?? false, right: clicks.right ?? false, canAct: clicks.canAct ?? true }, FIXED_DT);
}

/** Idles for `seconds`, collecting anything thrown. */
function idle(state: SpiritMovesState, seconds: number): { state: SpiritMovesState; strikes: SpiritStrike[] } {
  let s = state;
  const strikes: SpiritStrike[] = [];
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    const out = step(s);
    s = out.state;
    strikes.push(...out.strikes);
  }
  return { state: s, strikes };
}

/** Throws `n` blows, each COMBO_BLOW_TIME apart (plus a step), and returns the state just after the last. */
function chain(n: number): { state: SpiritMovesState; strikes: SpiritStrike[] } {
  let s = initialSpiritMoves();
  const strikes: SpiritStrike[] = [];
  for (let i = 0; i < n; i++) {
    const out = step(s, { left: true });
    s = out.state;
    strikes.push(...out.strikes);
    if (i < n - 1) s = idle(s, BLOW_STATS.blowTime + FIXED_DT).state;
  }
  return { state: s, strikes };
}

describe("the combo (criteria 1 and 2)", () => {
  it("starts with no chain going", () => {
    expect(initialSpiritMoves().combo.count).toBe(0);
  });

  it("counts blows 1 to 5 on clicks in a quick series; blow 5 hits harder", () => {
    const { state, strikes } = chain(BLOW_STATS.blows);
    expect(strikes.map((s) => s.blow)).toEqual([1, 2, 3, 4, 5]);
    expect(strikes.map((s) => s.damage)).toEqual([...Array(BLOW_STATS.blows - 1).fill(BLOW_STATS.damage), BLOW_STATS.lastBlowDamage]);
    expect(BLOW_STATS.lastBlowDamage).toBeGreaterThan(BLOW_STATS.damage);
    expect(strikes.every((s) => s.kind === "blow" && s.pushDistance === null)).toBe(true);
    expect(state.combo.count).toBe(5);
  });

  it("resets to 0 after a pause in clicking; the next click is blow 1", () => {
    const after2 = chain(2).state;
    const paused = idle(after2, BLOW_STATS.resetTime + FIXED_DT).state;
    expect(paused.combo.count).toBe(0);
    expect(step(paused, { left: true }).strikes[0].blow).toBe(1);
  });

  it("keeps the chain while the clicks come faster than the reset pause", () => {
    const after1 = chain(1).state;
    const waited = idle(after1, BLOW_STATS.resetTime - 0.1).state;
    expect(waited.combo.count).toBe(1);
    expect(step(waited, { left: true }).strikes[0].blow).toBe(2);
  });

  it("starts over at blow 1 after blow 5, once the end wait is over", () => {
    const after5 = chain(BLOW_STATS.blows).state;
    const tooSoon = step(after5, { left: true });
    expect(tooSoon.strikes).toEqual([]); // remembered, not thrown yet
    const { strikes, state } = idle(tooSoon.state, BLOW_STATS.endWait);
    expect(strikes.map((s) => s.blow)).toEqual([1]);
    expect(state.combo.count).toBe(1);
  });

  it("counts a blow that hits nothing (it counts throws, reading 1)", () => {
    // The logic has no targets at all: every click is a throw.
    expect(chain(3).state.combo.count).toBe(3);
  });

  it("remembers one click made during a blow and throws it as soon as it can (reading 2)", () => {
    const first = step(initialSpiritMoves(), { left: true });
    let s = first.state;
    s = step(s, { left: true }).state; // too soon: remembered
    s = step(s, { left: true }).state; // also too soon: ignored
    const { strikes, state } = idle(s, BLOW_STATS.blowTime + FIXED_DT);
    expect(strikes.map((x) => x.blow)).toEqual([2]);
    expect(state.combo.count).toBe(2);
    expect(idle(state, BLOW_STATS.blowTime + FIXED_DT).strikes).toEqual([]);
  });

  it("throws nothing while the Character cannot act (pinned), and remembers nothing", () => {
    const pinned = step(initialSpiritMoves(), { left: true, right: true, canAct: false });
    expect(pinned.strikes).toEqual([]);
    expect(idle(pinned.state, 1).strikes).toEqual([]);
  });
});

describe("the knock-away (criteria 3 and 5)", () => {
  it("alone: 12 damage and a 6 m push", () => {
    const { strikes } = step(initialSpiritMoves(), { right: true });
    expect(strikes).toHaveLength(1);
    expect(strikes[0]).toMatchObject({ kind: "knock", damage: KNOCK_AWAY_STATS.damage, pushDistance: KNOCK_AWAY_STATS.distance, finisher: false });
  });

  it("straight after blows it is the finisher: twice as far, 20 damage, and it ends the chain", () => {
    const after3 = chain(3).state;
    const { state, strikes } = step(after3, { right: true });
    expect(strikes[0]).toMatchObject({ kind: "knock", damage: FINISHER_STATS.damage, pushDistance: FINISHER_STATS.distance, finisher: true });
    expect(FINISHER_STATS.distance).toBeCloseTo(2 * KNOCK_AWAY_STATS.distance, 5);
    expect(state.combo.count).toBe(0);
    const next = idle(state, BLOW_STATS.blowTime).state;
    expect(step(next, { left: true }).strikes[0].blow).toBe(1);
  });

  it("after the chain has reset it is a knock-away alone again", () => {
    const paused = idle(chain(2).state, BLOW_STATS.resetTime + FIXED_DT).state;
    expect(step(paused, { right: true }).strikes[0].finisher).toBe(false);
  });

  it("has a 1 s cooldown; a right click during it does nothing and does not end the chain (reading 9)", () => {
    const knocked = step(initialSpiritMoves(), { right: true }).state;
    const afterBlows = (() => {
      let s = idle(knocked, BLOW_STATS.blowTime).state;
      s = step(s, { left: true }).state;
      return s;
    })();
    const during = step(afterBlows, { right: true });
    expect(during.strikes).toEqual([]);
    expect(during.state.combo.count).toBe(1);
    const ready = idle(knocked, KNOCK_AWAY_STATS.cooldown).state;
    expect(step(ready, { right: true }).strikes).toHaveLength(1);
  });

  it("a left and a right click in the same step throw the blow, then the finisher", () => {
    const { strikes, state } = step(initialSpiritMoves(), { left: true, right: true });
    expect(strikes.map((s) => s.kind)).toEqual(["blow", "knock"]);
    expect(strikes[1].finisher).toBe(true);
    expect(state.combo.count).toBe(0);
  });
});
