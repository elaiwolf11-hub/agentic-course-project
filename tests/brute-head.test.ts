import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, FIXED_DT } from "../src/sim/config";
import { CHARACTER_MAX_HP } from "../src/sim/combatConfig";
import { Combat, NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { BruteBody } from "../src/sim/enemies/bruteBody";
import { BRUTE, BRUTE_TUNING } from "../src/sim/enemies/bruteTuning";
import { NO_INPUT, type SimInput } from "../src/sim/input";
import type { Simulation } from "../src/sim/simulation";
import { input, makeSim } from "./helpers";

const SPOT = { x: 0, z: 5 };
/** Just above the Brute's head: the Character drops a few centimetres onto it. */
const ABOVE_HEAD = BRUTE.height + 0.15;

interface Fight {
  readonly sim: Simulation;
  readonly combat: Combat;
}

async function onTheHead(): Promise<Fight> {
  const sim = await makeSim({ start: { ...SPOT, feetHeight: ABOVE_HEAD } });
  const combat = new Combat(sim, { pickSpawn: () => SPOT });
  return { sim, combat };
}

function act(f: Fight, move: SimInput = NO_INPUT, action: Partial<CombatInput> = {}): CombatEvents {
  f.sim.step(move, FIXED_DT);
  return f.combat.step({ ...NO_ACTION, ...action }, FIXED_DT);
}

const playerFeet = (sim: Simulation): number => sim.state.position.y - BODY_HEIGHT / 2;
const bruteHead = (f: Fight): number => f.combat.brute!.feetHeight + BRUTE.height;

/** Steps until the Character stands on the Brute's head; returns the steps it took. */
function untilStanding(f: Fight): number {
  let i = 0;
  while (!(f.sim.state.grounded && playerFeet(f.sim) > 2) && i < 60) {
    act(f);
    i++;
  }
  return i;
}

describe("standing on the Brute's head (spec 005 items 10 and 11, criterion 9)", () => {
  it("landing there does no damage and gives no bounce", async () => {
    const f = await onTheHead();
    expect(untilStanding(f)).toBeLessThan(60);
    for (let i = 0; i < 30; i++) {
      act(f);
      expect(f.sim.state.velocity.y).toBeLessThanOrEqual(0);
      expect(Math.abs(playerFeet(f.sim) - bruteHead(f))).toBeLessThan(0.1);
    }
    expect(f.combat.health.hp).toBe(CHARACTER_MAX_HP);
  });

  it("it takes about 1 s to notice, winds up a reach-up punch for 0.6 s, then 25 HP and throws the Character off", async () => {
    const f = await onTheHead();
    untilStanding(f);
    const states: string[] = [];
    let thrownAt = -1;
    let struckUp = false;
    let from = f.sim.state.position;
    for (let i = 0; i < 150 && thrownAt < 0; i++) {
      from = f.sim.state.position;
      const e = act(f);
      states.push(f.combat.brute!.state);
      if (e.knockedBack) {
        thrownAt = i;
        struckUp = e.struck && e.struckUp;
      }
    }
    const firstNoticing = states.indexOf("noticing");
    expect(firstNoticing * FIXED_DT).toBeGreaterThan(0.9);
    expect(firstNoticing * FIXED_DT).toBeLessThan(1.15);
    expect((thrownAt - firstNoticing) * FIXED_DT).toBeGreaterThan(0.5);
    expect((thrownAt - firstNoticing) * FIXED_DT).toBeLessThan(0.7);
    expect(states.slice(0, firstNoticing)).not.toContain("winding up");
    expect(struckUp).toBe(true);
    expect(f.combat.health.hp).toBe(CHARACTER_MAX_HP - BRUTE_TUNING.strikeDamage);
    for (let i = 0; i < 90; i++) act(f);
    // Thrown well clear of where it stood (the Brute then walks after it, so its own spot is not the yardstick).
    const p = f.sim.state.position;
    expect(Math.hypot(p.x - from.x, p.z - from.z)).toBeGreaterThan(4);
  });

  it("a Character that jumps off during the wind-up takes nothing", async () => {
    const f = await onTheHead();
    untilStanding(f);
    for (let i = 0; i < 150 && f.combat.brute!.state !== "noticing"; i++) act(f);
    expect(f.combat.brute!.state).toBe("noticing");
    act(f, input({ jump: true, forward: true }));
    for (let i = 0; i < 60; i++) act(f, input({ forward: true }));
    expect(f.combat.health.hp).toBe(CHARACTER_MAX_HP);
  });

  it("the punch from the head hits the Brute", async () => {
    const f = await onTheHead();
    untilStanding(f);
    const e = act(f, NO_INPUT, { punch: true });
    expect(e.punched).toBe(true);
    expect(e.punchHit).toBe(true);
  });

  it("the slash from the head hits the Brute", async () => {
    const f = await onTheHead();
    untilStanding(f);
    const p = f.sim.state.position;
    const aim = { origin: { x: p.x, y: p.y + 1, z: p.z + 2 }, direction: { x: 0, y: -0.8, z: -0.6 } };
    let hit = false;
    act(f, NO_INPUT, { slash: true, aim });
    for (let i = 0; i < 30 && !hit; i++) hit = act(f).slashHitAt !== null;
    expect(hit).toBe(true);
  });
});

describe("coming down on the edge of its head (spec 005 criteria 1 and 9; verify run 2)", () => {
  it("a Character that comes down on the rounded edge of a still Brute's head never hangs in the air", async () => {
    for (let offset = 0.55; offset <= 1.0; offset += 0.05) {
      const side = [{ x: 1, z: 0 }, { x: 0, z: -1 }, { x: -0.6, z: 0.8 }][Math.round(offset * 20) % 3];
      const start = { x: SPOT.x + side.x * offset, z: SPOT.z + side.z * offset, feetHeight: BRUTE.height + 0.6 };
      const sim = await makeSim({ start });
      const body = new BruteBody(sim, SPOT);
      for (let i = 0; i < 120; i++) {
        sim.step(NO_INPUT, FIXED_DT);
        body.step({ move: { x: 0, z: 0 }, jump: false }, FIXED_DT);
      }
      // Either it stands on the head or it slid off to the ground; never stuck in between.
      expect(sim.state.grounded, `offset ${offset.toFixed(2)} m`).toBe(true);
    }
  });
});

describe("riding on its head (spec 005 item 12)", () => {
  async function rider(): Promise<{ sim: Simulation; body: BruteBody }> {
    const sim = await makeSim({ start: { ...SPOT, feetHeight: ABOVE_HEAD } });
    const body = new BruteBody(sim, SPOT);
    for (let i = 0; i < 30; i++) {
      sim.step(NO_INPUT, FIXED_DT);
      body.step({ move: { x: 0, z: 0 }, jump: false }, FIXED_DT);
    }
    expect(sim.state.grounded).toBe(true);
    return { sim, body };
  }

  it("the Character moves with a walking Brute", async () => {
    const { sim, body } = await rider();
    for (let i = 0; i < 60; i++) {
      sim.step(NO_INPUT, FIXED_DT);
      body.step({ move: { x: 1, z: 0 }, jump: false }, FIXED_DT);
    }
    expect(body.position.x).toBeGreaterThan(3);
    expect(Math.abs(sim.state.position.x - body.position.x)).toBeLessThan(0.2);
    expect(playerFeet(sim)).toBeGreaterThan(BRUTE.height - 0.1);
  });

  it("the Character rides a hop and is still on its head after it", async () => {
    const { sim, body } = await rider();
    let peak = 0;
    sim.step(NO_INPUT, FIXED_DT);
    body.step({ move: { x: 0, z: 0 }, jump: true }, FIXED_DT);
    for (let i = 0; i < 90; i++) {
      sim.step(NO_INPUT, FIXED_DT);
      body.step({ move: { x: 0, z: 0 }, jump: false }, FIXED_DT);
      peak = Math.max(peak, body.position.y - BRUTE.height / 2);
    }
    expect(peak).toBeGreaterThan(3);
    expect(Math.abs(playerFeet(sim) - (body.position.y + BRUTE.height / 2))).toBeLessThan(0.1);
  });
});
