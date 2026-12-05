/**
 * Spec 006c v1.2 item 1 and criterion 1 (verify round 1): the Ninja throws only when the straight line from it to
 * the Character's centre is clear of the Stage. On a Pillar top whose own edge blocks that line it used to throw
 * once a second, and every star stopped on its own top. Now it moves to a spot 8 to 25 m from the Character with a
 * clear line, within about 5 s, and throws from there.
 */
import { describe, expect, it } from "vitest";
import { FIXED_DT, PILLARS } from "../src/sim/config";
import type { Vec3 } from "../src/sim/attacks";
import { NinjaActor } from "../src/sim/enemies/ninjaActor";
import { initialNinjaBrain, stepNinjaBrain, type NinjaSenses } from "../src/sim/enemies/ninjaBrain";
import { createHideSpotFinder } from "../src/sim/enemies/ninjaSpots";
import { NINJA_TUNING as T } from "../src/sim/enemies/ninjaTuning";
import { lineClear, type CameraView } from "../src/sim/sight";
import { makeSim } from "./helpers";

const SENSES: NinjaSenses = {
  self: { x: 0, y: 7.9, z: -12 },
  player: { x: 0, y: 0.9, z: 0 },
  seen: true,
  wasHit: false,
  canAct: true,
  lineToPlayer: false,
  throwLine: false,
  cameraForward: { x: 0, z: -1 },
  lungeTouched: false,
  findHideSpot: () => ({ x: 40, z: 40 }),
  findThrowSpot: () => ({ x: 6, z: -10 }),
};

describe("throwing only along a clear line (006c item 1, plain logic)", () => {
  it("with the line blocked it throws nothing and heads for a spot with a clear line", () => {
    let state = initialNinjaBrain();
    for (let i = 0; i < 3 / FIXED_DT; i++) {
      const d = stepNinjaBrain(state, SENSES, FIXED_DT);
      expect(d.state.mode).toBe("moving to throw"); // v1.3: was "throwing" under v1.2
      expect(d.throwAt).toBeNull();
      expect(d.goal).toEqual({ x: 6, z: -10 });
      state = d.state;
    }
  });

  it("keeps the spot it picked while it runs there, and throws at once when the line clears", () => {
    let picks = 0;
    const findThrowSpot = (): { x: number; z: number } => {
      picks += 1;
      return { x: 6, z: -10 };
    };
    let state = initialNinjaBrain();
    for (let i = 0; i < 60; i++) state = stepNinjaBrain(state, { ...SENSES, findThrowSpot }, FIXED_DT).state;
    expect(picks).toBe(1);
    const clear = stepNinjaBrain(state, { ...SENSES, self: { x: 6, y: 0.9, z: -10 }, lineToPlayer: true, throwLine: true }, FIXED_DT);
    expect(clear.throwAt).toEqual(SENSES.player);
  });
});

describe('"moving to throw" while it runs to a spot with a clear line (006c v1.3 item 1, Reading 9)', () => {
  const AT_SPOT = { ...SENSES, self: { x: 6, y: 0.9, z: -10 }, lineToPlayer: true, throwLine: true };

  it('reads "moving to throw" while blocked and moving, releases no stars, then "throwing" at the first throw from the new spot', () => {
    let state = initialNinjaBrain();
    for (let i = 0; i < 2 / FIXED_DT; i++) {
      const d = stepNinjaBrain(state, SENSES, FIXED_DT);
      expect(d.state.mode).toBe("moving to throw");
      expect(d.throwAt).toBeNull();
      state = d.state;
    }
    const arrived = stepNinjaBrain(state, AT_SPOT, FIXED_DT);
    expect(arrived.state.mode).toBe("throwing");
    expect(arrived.throwAt).toEqual(SENSES.player);
  });

  it("counts as throwing for the 2 s unseen rule: unseen 2 s in a row ends it", () => {
    let state = initialNinjaBrain();
    for (let i = 0; i < 30; i++) state = stepNinjaBrain(state, SENSES, FIXED_DT).state;
    expect(state.mode).toBe("moving to throw");
    const unseen = { ...SENSES, seen: false };
    const steps = Math.round(T.backToHidingAfter / FIXED_DT);
    for (let i = 0; i < steps - 1; i++) {
      const d = stepNinjaBrain(state, unseen, FIXED_DT);
      expect(d.state.mode).toBe("moving to throw");
      expect(d.throwAt).toBeNull();
      state = d.state;
    }
    const after = stepNinjaBrain(state, unseen, FIXED_DT);
    expect(["hiding", "stalking"]).toContain(after.state.mode);
  });

  it("the F3 state readout shows \"moving to throw\" on the Pillar top", async () => {
    const pillar = PILLARS[1];
    const sim = await makeSim({ start: { x: pillar.x, z: pillar.z + 8 } });
    const free = (f: Vec3, d: Vec3, m: number): number => sim.freeDistance(f, d, m);
    const ninja = new NinjaActor(sim, { x: pillar.x, z: pillar.z }, createHideSpotFinder(free), pillar.height);
    const origin = { x: pillar.x, y: 2.5, z: pillar.z + 12 };
    const aim = { x: 0, y: pillar.height + 0.9 - origin.y, z: pillar.z - origin.z };
    const length = Math.hypot(aim.x, aim.y, aim.z);
    const view: CameraView = { origin, forward: { x: aim.x / length, y: aim.y / length, z: aim.z / length }, halfFovY: (35 * Math.PI) / 180, aspect: 16 / 9 };
    const states = new Set<string>();
    for (let i = 0; i < 6 / FIXED_DT; i++) {
      ninja.step(sim.state.position, view, FIXED_DT);
      states.add(ninja.state);
    }
    expect(states).toContain("moving to throw");
    expect(states).toContain("throwing");
    ninja.dispose();
  });
});

describe("on a Pillar top whose edge blocks the line (006c criterion 1, in the world)", () => {
  it("throws no star into the blocked line, and within about 5 s throws from 8 to 25 m with a clear line", async () => {
    const pillar = PILLARS[1]; // (-12, -25): 3 x 3 m, 7 m tall
    // The Character stands 8 m from the top's centre: the top's own edge blocks the line from the Ninja to it.
    const sim = await makeSim({ start: { x: pillar.x, z: pillar.z + 8 } });
    const free = (f: Vec3, d: Vec3, m: number): number => sim.freeDistance(f, d, m);
    const ninja = new NinjaActor(sim, { x: pillar.x, z: pillar.z }, createHideSpotFinder(free), pillar.height);
    // The camera behind the Character looks at the Ninja on the top, in sun, with a clear line: it is seen.
    const origin = { x: pillar.x, y: 2.5, z: pillar.z + 12 };
    const aim = { x: 0, y: pillar.height + 0.9 - origin.y, z: pillar.z - origin.z };
    const length = Math.hypot(aim.x, aim.y, aim.z);
    const view: CameraView = { origin, forward: { x: aim.x / length, y: aim.y / length, z: aim.z / length }, halfFovY: (35 * Math.PI) / 180, aspect: 16 / 9 };
    const player = sim.state.position;
    const blocked: string[] = [];
    let firstThrow: { t: number; distance: number } | null = null;
    let wasSeen = false;
    for (let i = 0; i < 6 / FIXED_DT; i++) {
      const out = ninja.step(player, view, FIXED_DT);
      if (i === 0) wasSeen = ninja.seen;
      if (!out.thrown) continue;
      const { from, at } = out.thrown;
      if (!lineClear(from, at, free)) blocked.push(`${(i * FIXED_DT).toFixed(2)} s`);
      const p = ninja.position;
      firstThrow ??= { t: i * FIXED_DT, distance: Math.hypot(p.x - player.x, p.z - player.z) };
    }
    expect(wasSeen).toBe(true);
    expect(blocked).toEqual([]);
    expect(firstThrow).not.toBeNull();
    expect(firstThrow!.t).toBeLessThanOrEqual(5);
    expect(firstThrow!.distance).toBeGreaterThanOrEqual(T.throwMinDistance - 0.5);
    expect(firstThrow!.distance).toBeLessThanOrEqual(T.throwMaxDistance + 0.5);
    ninja.dispose();
  });
});
