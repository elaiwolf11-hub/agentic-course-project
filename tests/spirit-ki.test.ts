/** Spec 007b (DRAFT) behaviours 1-3 as plain logic: the ki bar, its refill, and what the ki blast and the wave cost. */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { getMoveStats, getSpiritStats } from "../src/sim/spiritConfig";
import { initialKi, kiDebugLines, stepKi, type KiInput, type KiState } from "../src/sim/spiritKi";

const SPIRIT_STATS = getSpiritStats();
const KI_BLAST_STATS = getMoveStats("kiBlast");
const WAVE_STATS = getMoveStats("wave");

const IDLE: KiInput = { charge: false, still: true, canAct: true, blast: false, wave: false, meleeHits: 0 };

function step(state: KiState, overrides: Partial<KiInput> = {}) {
  return stepKi(state, { ...IDLE, ...overrides }, FIXED_DT);
}

function idle(state: KiState, seconds: number, overrides: Partial<KiInput> = {}): KiState {
  let s = state;
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) s = step(s, overrides).state;
  return s;
}

const withKi = (ki: number): KiState => ({ ...initialKi(), ki });

describe("ki bar (spec 007b behaviour 1)", () => {
  it("starts full", () => {
    expect(initialKi().ki).toBe(SPIRIT_STATS.kiMax);
    expect(initialKi().charging).toBe(false);
  });

  it("refills slowly by itself and never goes above the maximum", () => {
    const after = idle(withKi(50), 1);
    expect(after.ki).toBeCloseTo(50 + SPIRIT_STATS.kiPassiveRate, 5);
    expect(idle(withKi(SPIRIT_STATS.kiMax - 0.5), 2).ki).toBe(SPIRIT_STATS.kiMax);
  });

  it("charges clearly faster than the passive refill while C is held standing still", () => {
    const charged = idle(withKi(10), 1, { charge: true });
    const waited = idle(withKi(10), 1);
    expect(charged.ki - 10).toBeGreaterThan(5 * (waited.ki - 10));
    expect(charged.ki).toBeCloseTo(10 + SPIRIT_STATS.kiChargeRate + SPIRIT_STATS.kiPassiveRate, 4);
    expect(step(withKi(10), { charge: true }).state.charging).toBe(true);
  });

  it("does not charge while moving, in the air, or pinned", () => {
    for (const blocked of [{ still: false }, { canAct: false }]) {
      const s = step(withKi(10), { charge: true, ...blocked }).state;
      expect(s.charging).toBe(false);
      expect(s.ki).toBeCloseTo(10 + SPIRIT_STATS.kiPassiveRate * FIXED_DT, 6);
    }
  });

  it("gives a small step of ki once per strike that hits", () => {
    const s = step(withKi(10), { meleeHits: 2 }).state;
    expect(s.ki).toBeCloseTo(10 + 2 * SPIRIT_STATS.kiPerMeleeHit + SPIRIT_STATS.kiPassiveRate * FIXED_DT, 6);
  });
});

describe("ki blast (spec 007b behaviour 2)", () => {
  it("fires for no ki, then waits for its cooldown", () => {
    const first = step(withKi(0), { blast: true });
    expect(first.fired.blast).toBe(true);
    expect(first.state.ki).toBeCloseTo(SPIRIT_STATS.kiPassiveRate * FIXED_DT, 6);
    expect(step(first.state, { blast: true }).fired.blast).toBe(false);
    const ready = idle(first.state, KI_BLAST_STATS.cooldown);
    expect(step(ready, { blast: true }).fired.blast).toBe(true);
  });

  it("does not fire while pinned", () => {
    expect(step(withKi(50), { blast: true, canAct: false }).fired.blast).toBe(false);
  });
});

describe("energy wave (spec 007b behaviour 3)", () => {
  it("costs WAVE_COST ki when there is enough", () => {
    const out = step(withKi(SPIRIT_STATS.kiMax), { wave: true });
    expect(out.fired.wave).toBe(true);
    expect(out.state.ki).toBeCloseTo(SPIRIT_STATS.kiMax - WAVE_STATS.cost, 6);
  });

  it("fires nothing and keeps the ki with too little", () => {
    const out = step(withKi(WAVE_STATS.cost - 1), { wave: true });
    expect(out.fired.wave).toBe(false);
    expect(out.state.ki).toBeCloseTo(WAVE_STATS.cost - 1 + SPIRIT_STATS.kiPassiveRate * FIXED_DT, 6);
  });

  it("waits for its cooldown between two waves", () => {
    const first = step(withKi(SPIRIT_STATS.kiMax), { wave: true });
    expect(step(first.state, { wave: true }).fired.wave).toBe(false);
    const ready = idle(first.state, WAVE_STATS.cooldown);
    expect(step(ready, { wave: true }).fired.wave).toBe(true);
  });

  it("three waves from a full bar, not four", () => {
    let s = initialKi();
    let fired = 0;
    for (let i = 0; i < 4; i++) {
      const out = step(s, { wave: true });
      if (out.fired.wave) fired++;
      s = idle(out.state, WAVE_STATS.cooldown, { still: false });
    }
    expect(fired).toBe(3);
  });

  it("does not fire while pinned", () => {
    expect(step(withKi(SPIRIT_STATS.kiMax), { wave: true, canAct: false }).fired.wave).toBe(false);
  });
});

describe("charging blocks attacks (spec 007b v7 reading 2)", () => {
  it("while charging, neither the ki blast nor the wave fires, and ki does not drop", () => {
    const out = step(withKi(50), { charge: true, still: true, blast: true, wave: true });
    expect(out.state.charging).toBe(true);
    expect(out.fired).toEqual({ blast: false, wave: false });
    expect(out.state.ki).toBeCloseTo(50 + (SPIRIT_STATS.kiPassiveRate + SPIRIT_STATS.kiChargeRate) * FIXED_DT, 6);
  });

  it("holding C while moving charges nothing and blocks nothing", () => {
    const out = step(withKi(50), { charge: true, still: false, blast: true, wave: true });
    expect(out.state.charging).toBe(false);
    expect(out.fired).toEqual({ blast: true, wave: true });
  });
});

describe("F3 lines (spec 007b reading 1)", () => {
  it("shows ki rounded down, the charge and the super menu", () => {
    expect(kiDebugLines({ ...withKi(73.9), charging: true }, false)).toEqual(["ki: 73 / 100", "ki charging: yes", "super menu: closed"]);
    expect(kiDebugLines(initialKi(), true)).toEqual(["ki: 100 / 100", "ki charging: no", "super menu: open"]);
  });
});
