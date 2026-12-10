/** Spec 007c v3 in the fight: holding Ctrl + Space pushes Spirit Warrior, drains ki and hurts the Enemies the beam touches. */
import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, FIXED_DT } from "../src/sim/config";
import { Combat, NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { BRUTE } from "../src/sim/enemies/bruteTuning";
import { randomSpawnPoint } from "../src/sim/enemies/spawn";
import { SPIRIT_WARRIOR, type MoveSet } from "../src/sim/characters";
import type { Vec2 } from "../src/sim/movement";
import { NO_INPUT, type SimInput } from "../src/sim/input";
import type { Simulation } from "../src/sim/simulation";
import { FEET_BEAM_DAMAGE, FEET_BEAM_DRAIN, KI_MAX } from "../src/sim/spiritConfig";
import { input, makeSim } from "./helpers";

/** The camera looks along +z, level. */
const AIM_PLUS_Z = { origin: { x: 0, y: 2.5, z: -4 }, direction: { x: 0, y: 0, z: 1 } };
/** The camera looks along +z and up at 45 degrees. */
const AIM_UP = { ...AIM_PLUS_Z, direction: { x: 0, y: Math.SQRT1_2, z: Math.SQRT1_2 } };
const PRESS: Partial<CombatInput> = { feetBeamPressed: true, feetBeamHeld: true };
const HOLD: Partial<CombatInput> = { feetBeamHeld: true };

interface Fight {
  readonly sim: Simulation;
  readonly combat: Combat;
}

async function fight(spot: Vec2, moves?: MoveSet, withNinja = false): Promise<Fight> {
  const sim = await makeSim(moves ? { jumpHeight: SPIRIT_WARRIOR.kit.jumpHeight, runSpeed: SPIRIT_WARRIOR.kit.runSpeed } : undefined);
  let first = true;
  const combat = new Combat(sim, {
    random: () => 0.5,
    moves,
    withNinja,
    pickSpawn: (r, player) => {
      if (!first) return randomSpawnPoint(r, player);
      first = false;
      return spot;
    },
  });
  act({ sim, combat });
  combat.holdEnemy("brute", true);
  for (let i = 0; i < 12; i++) act({ sim, combat });
  return { sim, combat };
}

function act(f: Fight, action: Partial<CombatInput> = {}, move: SimInput = NO_INPUT): CombatEvents {
  f.sim.step(move, FIXED_DT);
  return f.combat.step({ ...NO_ACTION, aim: AIM_PLUS_Z, ...action }, FIXED_DT);
}

function actFor(f: Fight, seconds: number, action: Partial<CombatInput> = {}, move: SimInput = NO_INPUT): CombatEvents[] {
  const all: CombatEvents[] = [];
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) all.push(act(f, action, move));
  return all;
}

const feetHeight = (f: Fight): number => f.sim.state.position.y - BODY_HEIGHT / 2;
const ki = (f: Fight): number => f.combat.ki?.ki ?? -1;
const FAR: Vec2 = { x: 30, z: -30 };

describe("the feet beam push (criteria 2 and 3)", () => {
  it("held from the ground, pushes Spirit Warrior up and along the aim while ki drops steadily", async () => {
    const f = await fight(FAR, "combo-knock");
    const start = f.sim.state.position;
    act(f, { ...PRESS, aim: AIM_UP });
    actFor(f, 0.5 - FIXED_DT, { ...HOLD, aim: AIM_UP });
    expect(feetHeight(f)).toBeGreaterThan(3);
    expect(f.sim.state.position.z - start.z).toBeGreaterThan(3);
    expect(Math.abs(f.sim.state.position.x - start.x)).toBeLessThan(0.05);
    expect(ki(f)).toBeCloseTo(KI_MAX - FEET_BEAM_DRAIN * 0.5, 0);
  });

  it("level aim from the ground still leaves the ground, then flies on with no gravity while it fires", async () => {
    const f = await fight(FAR, "combo-knock");
    const start = f.sim.state.position;
    act(f, PRESS);
    actFor(f, 0.3, HOLD);
    expect(feetHeight(f)).toBeGreaterThan(0.05);
    const rising = f.sim.state.velocity.y;
    actFor(f, 0.3, HOLD);
    expect(rising).toBeGreaterThanOrEqual(0);
    expect(f.sim.state.velocity.y).toBeCloseTo(rising, 3);
    expect(f.sim.state.position.z - start.z).toBeGreaterThan(10);
  });

  it("letting go stops it: Spirit Warrior falls and ki stops dropping", async () => {
    const f = await fight(FAR, "combo-knock");
    act(f, { ...PRESS, aim: AIM_UP });
    actFor(f, 0.3, { ...HOLD, aim: AIM_UP });
    const kiAtStop = ki(f);
    const heightAtStop = feetHeight(f);
    const events = actFor(f, 0.8);
    expect(events.some((e) => e.feetBeam !== undefined)).toBe(false);
    expect(f.sim.state.velocity.y).toBeLessThan(0);
    expect(feetHeight(f)).toBeGreaterThan(heightAtStop); // it coasts up, then falls as after a jump
    expect(ki(f)).toBeGreaterThanOrEqual(kiAtStop);
  });

  it("held on from full ki runs out and stops by itself; holding on does not restart it", async () => {
    const f = await fight(FAR, "combo-knock");
    act(f, PRESS);
    actFor(f, KI_MAX / FEET_BEAM_DRAIN + 0.1, HOLD);
    expect(ki(f)).toBeLessThan(1);
    const after = actFor(f, 1, HOLD);
    expect(after.some((e) => e.feetBeam !== undefined)).toBe(false);
  });

  it("with no ki, Ctrl + Space does nothing", async () => {
    const f = await fight(FAR, "combo-knock");
    f.combat.setKi(0);
    const start = f.sim.state.position;
    const events = actFor(f, 0.3, PRESS);
    expect(events.some((e) => e.feetBeam !== undefined)).toBe(false);
    expect(f.sim.state.position.y).toBeCloseTo(start.y, 3);
  });

  it("does nothing while charging (criterion 5)", async () => {
    const f = await fight(FAR, "combo-knock");
    actFor(f, 0.5, { charge: true });
    expect(f.combat.ki?.charging).toBe(true);
    const events = actFor(f, 0.2, { charge: true, ...PRESS });
    expect(events.some((e) => e.feetBeam !== undefined)).toBe(false);
    expect(feetHeight(f)).toBeLessThan(0.05);
  });

  it("a hit's throw ends it; holding on does not restart it, a new press does (criterion 4)", async () => {
    const f = await fight(FAR, "combo-knock");
    act(f, { ...PRESS, aim: AIM_UP });
    actFor(f, 0.2, { ...HOLD, aim: AIM_UP });
    f.sim.knockback({ x: 4, y: 2, z: 0 }); // as an Enemy's hit throws it
    const held = actFor(f, 0.5, { ...HOLD, aim: AIM_UP });
    expect(held.some((e) => e.feetBeam !== undefined)).toBe(false);
    expect(act(f, { ...PRESS, aim: AIM_UP }).feetBeam).toBeDefined();
  });

  it("the move keys do not steer during the push (criterion 4)", async () => {
    const f = await fight(FAR, "combo-knock");
    const start = f.sim.state.position;
    act(f, PRESS);
    actFor(f, 0.4, HOLD, input({ left: true, dash: true, yaw: 0 }));
    expect(Math.abs(f.sim.state.position.x - start.x)).toBeLessThan(0.05);
    expect(f.sim.state.dashing).toBe(false);
  });
});

describe("the beam hurts the Enemies it touches (criterion 8)", () => {
  it("a Brute behind a level flight loses HP a little at a time, while the beam still reaches it", async () => {
    const f = await fight({ x: 0, z: -2 }, "combo-knock");
    f.combat.placeCharacter(0, 0, 1.2);
    // The camera sits above the Brute, so the aim line passes over it.
    const aim = { ...AIM_PLUS_Z, origin: { x: 0, y: 5, z: -4 } };
    const events = [act(f, { ...PRESS, aim }), ...actFor(f, 0.6, { ...HOLD, aim })];
    const hitSteps = events.filter((e) => (e.feetBeam?.hits ?? 0) > 0).length;
    const lost = BRUTE.maxHp - (f.combat.brute?.hp ?? BRUTE.maxHp);
    expect(hitSteps).toBeGreaterThanOrEqual(2);
    expect(lost).toBe(hitSteps * FEET_BEAM_DAMAGE);
    expect(lost).toBeLessThan(BRUTE.maxHp / 4);
  });

  it("passes through: a Brute and the Ninja on one line both lose HP", async () => {
    const f = await fight({ x: 0, z: -2 }, "combo-knock", true);
    expect(f.combat.placeEnemy("ninja", { x: 0, z: -4.5 }, 0)).toBe(true);
    f.combat.holdEnemy("ninja", true);
    f.combat.placeCharacter(0, 0, 1.2);
    const ninjaHp = f.combat.ninja?.hp ?? 0;
    const aim = { ...AIM_PLUS_Z, origin: { x: 0, y: 5, z: -4 } };
    act(f, { ...PRESS, aim });
    expect(f.combat.brute?.hp).toBeLessThan(BRUTE.maxHp);
    expect(f.combat.ninja?.hp ?? 0).toBeLessThan(ninjaHp);
  });

  it("a Brute off to the side loses nothing", async () => {
    const f = await fight({ x: 6, z: -6 }, "combo-knock");
    f.combat.placeCharacter(0, 0, 1.2);
    act(f, PRESS);
    actFor(f, 0.3, HOLD);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp);
  });
});

describe("the Test Character (criterion 7)", () => {
  it("Ctrl + Space does nothing", async () => {
    const f = await fight(FAR);
    const start = f.sim.state.position;
    const events = actFor(f, 0.5, PRESS);
    expect(events.some((e) => e.feetBeam !== undefined)).toBe(false);
    expect(f.sim.state.position.y).toBeCloseTo(start.y, 3);
    expect(f.sim.state.position.z).toBeCloseTo(start.z, 3);
  });
});
