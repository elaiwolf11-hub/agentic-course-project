/** Spec 007c v3 behaviour 2 as plain logic: when the feet beam fires, where it pushes, whom it hurts and its ki. */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { getMoveStats, getSpiritStats } from "../src/sim/spiritConfig";
import { initialKi, stepKi, type KiInput, type KiState } from "../src/sim/spiritKi";
import { beamTouches, feetBeamDirection, nextBeamOn, stepBeamHits, type BeamControl } from "../src/sim/feetBeam";
import type { Target } from "../src/sim/attacks";

const FEET_BEAM_STATS = getMoveStats("feetBeam");
const SPIRIT_STATS = getSpiritStats();

const DEG = Math.PI / 180;
const upAngle = (v: { x: number; y: number; z: number }): number => Math.asin(v.y / Math.hypot(v.x, v.y, v.z)) / DEG;

describe("feet beam direction (reading 2)", () => {
  it("in the air follows the aim exactly, down included", () => {
    const down = feetBeamDirection({ x: 0, y: -1, z: 1 }, false, { x: 1, z: 0 });
    expect(down.y).toBeCloseTo(-Math.SQRT1_2, 9);
    expect(down.z).toBeCloseTo(Math.SQRT1_2, 9);
  });

  it("on the ground lifts a flat or downward aim to the least upward angle, keeping its heading", () => {
    const flat = feetBeamDirection({ x: 0, y: 0, z: 1 }, true, { x: 1, z: 0 });
    expect(upAngle(flat)).toBeCloseTo(FEET_BEAM_STATS.minLiftDegrees, 6);
    expect(flat.z).toBeGreaterThan(0);
    expect(flat.x).toBeCloseTo(0, 9);
  });

  it("on the ground keeps a steeper upward aim as it is", () => {
    const steep = feetBeamDirection({ x: 0, y: 2, z: 1 }, true, { x: 1, z: 0 });
    expect(upAngle(steep)).toBeCloseTo(Math.atan2(2, 1) / DEG, 6);
  });

  it("aimed straight down on the ground keeps the camera's facing", () => {
    const d = feetBeamDirection({ x: 0, y: -1, z: 0 }, true, { x: 1, z: 0 });
    expect(d.x).toBeGreaterThan(0);
    expect(upAngle(d)).toBeCloseTo(FEET_BEAM_STATS.minLiftDegrees, 6);
  });
});

describe("feet beam start and stop (readings 5 and 6)", () => {
  const ready: BeamControl = { pressed: false, held: false, free: true, ki: SPIRIT_STATS.kiMax, thrown: false };

  it("starts only on a press with ki, and goes on while held", () => {
    expect(nextBeamOn(false, { ...ready, held: true })).toBe(false);
    expect(nextBeamOn(false, { ...ready, pressed: true, held: true })).toBe(true);
    expect(nextBeamOn(true, { ...ready, held: true })).toBe(true);
  });

  it("stops when a key is let go", () => {
    expect(nextBeamOn(true, { ...ready, held: false })).toBe(false);
  });

  it("stops on a hit, a pin or charging, and holding on does not restart it", () => {
    for (const stop of [{ thrown: true }, { free: false }]) {
      expect(nextBeamOn(true, { ...ready, held: true, ...stop })).toBe(false);
      expect(nextBeamOn(false, { ...ready, held: true })).toBe(false);
    }
    expect(nextBeamOn(false, { ...ready, pressed: true, held: true, free: false })).toBe(false);
  });

  it("does not start or go on with no ki", () => {
    expect(nextBeamOn(false, { ...ready, pressed: true, held: true, ki: 0 })).toBe(false);
    expect(nextBeamOn(true, { ...ready, held: true, ki: 0 })).toBe(false);
  });

  it("does not start on the passive trickle shown as ki 0", () => {
    expect(nextBeamOn(false, { ...ready, pressed: true, held: true, ki: 0.5 })).toBe(false);
  });
});

describe("feet beam ki (behaviour 2, criterion 3)", () => {
  const IDLE: KiInput = { charge: false, still: false, canAct: true, blast: false, wave: false, meleeHits: 0 };
  const beam = (s: KiState) => stepKi(s, { ...IDLE, feetBeam: true }, FIXED_DT).state;

  it("drains its rate every second while it fires, with no passive fill", () => {
    let s = initialKi();
    for (let i = 0; i < 60; i++) s = beam(s);
    expect(s.ki).toBeCloseTo(SPIRIT_STATS.kiMax - FEET_BEAM_STATS.drain, 6);
  });

  it("never goes below 0", () => {
    let s: KiState = { ...initialKi(), ki: 0.1 };
    s = beam(s);
    expect(s.ki).toBe(0);
  });

  it("drains clearly faster than ki fills, so a held beam runs out", () => {
    let s = initialKi();
    for (let i = 0; i < Math.ceil(SPIRIT_STATS.kiMax / FEET_BEAM_STATS.drain / FIXED_DT) + 1; i++) s = beam(s);
    expect(s.ki).toBe(0);
  });
});

describe("whom the beam touches (reading 7)", () => {
  const enemy = (id: number, z: number, x = 0): Target => ({ id, position: { x, y: 0.9, z }, radius: 0.4, halfHeight: 0.9 });
  const feet = { x: 0, y: 0.9, z: 0 };
  const back = { x: 0, y: 0, z: -1 };

  it("passes through and touches every Enemy along it, up to its length", () => {
    const ids = beamTouches(feet, back, FEET_BEAM_STATS.length, [enemy(1, -2), enemy(2, -5), enemy(3, -(FEET_BEAM_STATS.length + 3))]);
    expect(ids).toEqual([1, 2]);
  });

  it("does not touch an Enemy beside it or in front", () => {
    expect(beamTouches(feet, back, FEET_BEAM_STATS.length, [enemy(1, -3, 3), enemy(2, 3)])).toEqual([]);
  });

  it("stops at a shorter length (a wall or the ground)", () => {
    expect(beamTouches(feet, back, 1, [enemy(1, -5)])).toEqual([]);
  });
});

describe("beam hits over time (reading 7)", () => {
  it("hurts at once on touch, then every interval while touched", () => {
    let timers: ReadonlyMap<number, number> = new Map();
    let hits = 0;
    const steps = Math.round(1 / FIXED_DT);
    for (let i = 0; i < steps; i++) {
      const out = stepBeamHits(timers, [7], FIXED_DT);
      timers = out.timers;
      hits += out.hits.filter((id) => id === 7).length;
    }
    expect(hits).toBe(Math.round(1 / FEET_BEAM_STATS.hitInterval));
  });

  it("forgets an Enemy that leaves the beam, so a new touch hurts at once", () => {
    const first = stepBeamHits(new Map(), [7], FIXED_DT);
    const gone = stepBeamHits(first.timers, [], FIXED_DT);
    expect(gone.timers.has(7)).toBe(false);
    expect(stepBeamHits(gone.timers, [7], FIXED_DT).hits).toEqual([7]);
  });
});
