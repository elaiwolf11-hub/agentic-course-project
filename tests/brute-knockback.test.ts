import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, FIXED_DT } from "../src/sim/config";
import { reachUpPush, shockwavePush, strikePush } from "../src/sim/enemies/bruteActor";
import type { Vec3 } from "../src/sim/attacks";
import { Combat, NO_ACTION } from "../src/sim/combat";
import { CHARACTER_MAX_HP } from "../src/sim/combatConfig";
import { NO_INPUT } from "../src/sim/input";
import { makeSim, run } from "./helpers";

/** Throws a still Character with `push` on open ground; returns how far it went flat and its highest feet height. */
async function throwWith(push: Vec3): Promise<{ distance: number; peakFeet: number }> {
  const sim = await makeSim();
  run(sim, 0.2);
  const start = sim.state.position;
  sim.knockback(push);
  let peakFeet = 0;
  for (let i = 0; i < 180; i++) {
    run(sim, FIXED_DT);
    peakFeet = Math.max(peakFeet, sim.state.position.y - BODY_HEIGHT / 2);
  }
  const end = sim.state.position;
  return { distance: Math.hypot(end.x - start.x, end.z - start.z), peakFeet };
}

describe("punch knockback (spec 005 item 14, criterion 10)", () => {
  const brute: Vec3 = { x: -1.5, y: 1.44, z: 0 };
  const player: Vec3 = { x: 0, y: BODY_HEIGHT / 2, z: 0 };

  it("throws the Character about 8 m flat on open ground (within 20%)", async () => {
    const { distance } = await throwWith(strikePush(brute, player, { x: 1, z: 0 }));
    expect(distance).toBeGreaterThan(6.4);
    expect(distance).toBeLessThan(9.6);
  });

  it("throws it higher than the shockwave's push", async () => {
    const punch = await throwWith(strikePush(brute, player, { x: 1, z: 0 }));
    const wave = await throwWith(shockwavePush(brute, player));
    expect(punch.peakFeet).toBeGreaterThan(wave.peakFeet + 0.3);
    expect(punch.distance).toBeGreaterThan(wave.distance * 1.5);
  });

  it("pushes away from the Brute, flat; right on its centre it goes the way the Brute faces", () => {
    const away = strikePush(brute, player, { x: 0, z: 1 });
    expect(away.x).toBeGreaterThan(0);
    expect(away.z).toBeCloseTo(0, 9);
    const onCentre = strikePush({ x: 0, y: 1.44, z: 0 }, { x: 0, y: 3.5, z: 0 }, { x: 0, z: -1 });
    expect(onCentre.x).toBeCloseTo(0, 9);
    expect(onCentre.z).toBeLessThan(0);
    expect(onCentre.y).toBeGreaterThan(0);
  });
});

describe("the reach-up punch throws harder (spec 005 v1.2 item 14)", () => {
  const brute: Vec3 = { x: -1.5, y: 1.44, z: 0 };
  const player: Vec3 = { x: 0, y: BODY_HEIGHT / 2, z: 0 };

  it("throws the Character about 12 m flat on open ground (within 20%)", async () => {
    const { distance } = await throwWith(reachUpPush(brute, player, { x: 1, z: 0 }));
    expect(distance).toBeGreaterThan(9.6);
    expect(distance).toBeLessThan(14.4);
  });

  it("goes the same way as the strike's push, up and away from the Brute", () => {
    const up = reachUpPush(brute, player, { x: 0, z: 1 });
    const strike = strikePush(brute, player, { x: 0, z: 1 });
    expect(Math.sign(up.x)).toBe(Math.sign(strike.x));
    expect(up.z).toBeCloseTo(0, 9);
    expect(up.y).toBeGreaterThan(0);
  });
});

describe("a strike that hits throws the Character (spec 005 item 14, in the fight)", () => {
  it("takes 25 HP and throws the Character away from the Brute", async () => {
    const sim = await makeSim();
    const combat = new Combat(sim, { pickSpawn: () => ({ x: 0, z: -3 }) });
    let thrown = false;
    let hpAfter = CHARACTER_MAX_HP;
    for (let i = 0; i < 120 && !thrown; i++) {
      sim.step(NO_INPUT, FIXED_DT);
      const events = combat.step(NO_ACTION, FIXED_DT);
      thrown = events.strikeHit && events.knockedBack;
      hpAfter = combat.health.hp;
    }
    expect(thrown).toBe(true);
    expect(hpAfter).toBe(CHARACTER_MAX_HP - 25);
    run(sim, 2);
    expect(sim.state.position.z).toBeGreaterThan(5); // thrown along +z, away from the Brute at z -3
  });
});
