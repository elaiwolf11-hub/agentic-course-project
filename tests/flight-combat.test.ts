/** Spec 014 in the fight: Flight limits none of Spirit Warrior's moves and never touches his ki. */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { NO_INPUT, type SimInput } from "../src/sim/input";
import { input } from "./helpers";
import { gameStep, startFight, type Fight } from "./fightSetup";

const AIM_PLUS_Z = { origin: { x: 0, y: 2.5, z: -4 }, direction: { x: 0, y: 0, z: 1 } };
const F = input({ flight: true });

async function spiritFight(): Promise<Fight> {
  const { jumpHeight, runSpeed, flight } = SPIRIT_WARRIOR.kit;
  const f = await startFight({ random: () => 0.5, brute: { x: 30, z: -30 }, moves: "combo-knock", body: { jumpHeight, runSpeed, flight } });
  act(f);
  f.combat.holdEnemy("brute", true);
  for (let i = 0; i < 30; i++) act(f);
  return f;
}

function act(f: Fight, action: Partial<CombatInput> = {}, move: SimInput = NO_INPUT): CombatEvents {
  return gameStep(f, { ...NO_ACTION, aim: AIM_PLUS_Z, ...action }, move);
}

function actFor(f: Fight, seconds: number, action: Partial<CombatInput> = {}, move: SimInput = NO_INPUT): CombatEvents[] {
  const all: CombatEvents[] = [];
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) all.push(act(f, action, move));
  return all;
}

/** Presses F and waits until the take-off rise is over: he hovers. */
function takeOff(f: Fight): void {
  act(f, {}, F);
  actFor(f, 1);
  expect(f.sim.state.inFlight).toBe(true);
}

const ki = (f: Fight): number => f.combat.ki?.ki ?? -1;

describe("spec 014: Flight and ki (criteria 7 and 9)", () => {
  it("charging ki works while he hovers in place", async () => {
    const f = await spiritFight();
    takeOff(f);
    f.combat.setKi(20);
    actFor(f, 1, { charge: true });
    expect(f.combat.ki?.charging).toBe(true);
    expect(ki(f)).toBeGreaterThan(40);
    expect(f.sim.state.inFlight).toBe(true);
  });

  it("Flight never changes his ki: flying around gives the same ki as standing", async () => {
    const flying = await spiritFight();
    const standing = await spiritFight();
    flying.combat.setKi(50);
    standing.combat.setKi(50);
    act(flying, {}, F);
    act(standing);
    const moves = [input({ up: true }), input({ forward: true, fast: true }), input({ down: true }), input({ left: true })];
    for (const move of moves) {
      actFor(flying, 0.5, {}, move);
      actFor(standing, 0.5);
    }
    expect(ki(flying)).toBe(ki(standing));
  });
});

describe("spec 014: every move works in Flight (criterion 9)", () => {
  it("the combo blows, the knock-away, the ki blast and the wave all go off in the air", async () => {
    const f = await spiritFight();
    takeOff(f);
    const events = [
      ...actFor(f, 0.3, { punch: true }),
      ...actFor(f, 1.2),
      ...actFor(f, 0.05, { slash: true }),
      ...actFor(f, 0.5),
      ...actFor(f, 0.05, { kiBlast: true }),
      ...actFor(f, 0.5),
      ...actFor(f, 0.05, { ctrlLeft: true }),
    ];
    expect(events.some((e) => (e.blow ?? 0) >= 1)).toBe(true);
    expect(events.some((e) => e.knockAway === true || e.finisher === true)).toBe(true);
    expect(events.some((e) => e.kiBlastFired === true)).toBe(true);
    expect(events.some((e) => e.wave !== undefined)).toBe(true);
    expect(f.sim.state.inFlight).toBe(true);
  });

  it("a feet beam that ends in Flight leaves him in Flight, hovering", async () => {
    const f = await spiritFight();
    takeOff(f);
    const fired = actFor(f, 0.5, { feetBeamPressed: true, feetBeamHeld: true });
    expect(fired.some((e) => e.feetBeam !== undefined)).toBe(true);
    actFor(f, 1);
    expect(f.sim.state.inFlight).toBe(true);
    const height = f.sim.state.position.y;
    actFor(f, 1);
    expect(f.sim.state.position.y).toBeCloseTo(height, 6);
    expect(f.sim.state.velocity.x).toBe(0);
    expect(f.sim.state.velocity.z).toBe(0);
  });
});

describe("spec 014 v4: F works in the middle of any move (reading 13)", () => {
  it.each<[string, Partial<CombatInput>]>([
    ["the combo", { punch: true }],
    ["charging ki", { charge: true }],
    ["the feet beam", { feetBeamPressed: true, feetBeamHeld: true }],
  ])("during %s F starts Flight, and F again ends it", async (_move, action) => {
    const f = await spiritFight();
    f.combat.setKi(60);
    actFor(f, 0.1, action);
    act(f, action, F);
    expect(f.sim.state.inFlight).toBe(true);
    actFor(f, 0.1, action);
    act(f, action, F);
    expect(f.sim.state.inFlight).toBe(false);
  });

  it("moving ends the charge in the air, as on the ground (reading 15)", async () => {
    const f = await spiritFight();
    takeOff(f);
    f.combat.setKi(20);
    actFor(f, 0.5, { charge: true });
    expect(f.combat.ki?.charging).toBe(true);
    actFor(f, 0.3, { charge: true }, input({ forward: true, pitch: -1 }));
    expect(f.combat.ki?.charging).toBe(false);
  });
});

describe("spec 014: blows land in the air (criterion 9, W7)", () => {
  it("the combo hits a Brute in front of him while he hovers (yaw 0 faces -z)", async () => {
    const { jumpHeight, runSpeed, flight } = SPIRIT_WARRIOR.kit;
    const f = await startFight({ random: () => 0.5, brute: { x: 0, z: -2.2 }, moves: "combo-knock", body: { jumpHeight, runSpeed, flight } });
    act(f);
    f.combat.holdEnemy("brute", true);
    for (let i = 0; i < 30; i++) act(f);
    takeOff(f);
    const before = f.combat.brute!.hp;
    const events = [...actFor(f, 0.05, { punch: true }), ...actFor(f, 0.3), ...actFor(f, 0.05, { punch: true }), ...actFor(f, 0.3)];
    expect(f.sim.state.inFlight).toBe(true);
    expect(f.sim.state.grounded).toBe(false);
    expect(events.some((e) => (e.blow ?? 0) >= 1)).toBe(true);
    expect(f.combat.brute!.hp).toBeLessThan(before);
  });
});
