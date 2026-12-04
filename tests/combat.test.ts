import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, FIXED_DT } from "../src/sim/config";
import { CHARACTER_MAX_HP } from "../src/sim/combatConfig";
import { Combat, NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { isOutOfCombat } from "../src/sim/health";
import { randomSpawnPoint } from "../src/sim/enemies/spawn";
import { BRUTE, BRUTE_TUNING } from "../src/sim/enemies/bruteTuning";
import type { Vec2 } from "../src/sim/movement";
import { NO_INPUT, type SimInput } from "../src/sim/input";
import type { Simulation, SimulationOptions } from "../src/sim/simulation";
import { input, makeSim } from "./helpers";

/** A camera behind the Character at the start, looking along -z (where yaw 0 faces). */
const AIM_AHEAD = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: 0, z: -1 } };

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

interface Fight {
  readonly sim: Simulation;
  readonly combat: Combat;
}

/** The first Brute spawns at `spot`; later ones at random spots like in the game. */
async function fight(spot: Vec2, options?: SimulationOptions): Promise<Fight> {
  const sim = await makeSim(options);
  let first = true;
  const combat = new Combat(sim, {
    random: seeded(7),
    pickSpawn: (random, player) => {
      if (!first) return randomSpawnPoint(random, player);
      first = false;
      return spot;
    },
  });
  return { sim, combat };
}

/** One game step the way the render loop does it: the Character moves (not during Run over), then the fight. */
function act(f: Fight, move: SimInput = NO_INPUT, action: Partial<CombatInput> = {}): CombatEvents {
  f.sim.step(f.combat.runOver ? NO_INPUT : move, FIXED_DT);
  return f.combat.step({ ...NO_ACTION, aim: AIM_AHEAD, ...action }, FIXED_DT);
}

function wait(f: Fight, seconds: number, move: SimInput = NO_INPUT): CombatEvents[] {
  const events: CombatEvents[] = [];
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) events.push(act(f, move));
  return events;
}

/** A camera 4 m behind the Character, aimed at the Brute's chest. */
function aimAt(f: Fight): CombatInput["aim"] {
  const p = f.sim.state.position;
  const origin = { x: p.x, y: p.y + BODY_HEIGHT, z: p.z + 4 };
  const target = f.combat.brute?.position ?? { x: p.x, y: p.y, z: p.z - 10 };
  const d = { x: target.x - origin.x, y: target.y - origin.y, z: target.z - origin.z };
  const length = Math.hypot(d.x, d.y, d.z);
  return { origin, direction: { x: d.x / length, y: d.y / length, z: d.z / length } };
}

describe("punch (criterion 1)", () => {
  it("takes 10 HP from a Brute 1.5 m in front, once per cooldown", async () => {
    const f = await fight({ x: 0, z: -1.5 });
    act(f, NO_INPUT, { punch: true });
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp - 10);
    act(f, NO_INPUT, { punch: true });
    wait(f, 0.1);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp - 10);
    expect(isOutOfCombat(f.combat.health)).toBe(false);
  });

  it("does nothing to a Brute 2.5 m in front", async () => {
    const f = await fight({ x: 0, z: -2.5 });
    act(f, NO_INPUT, { punch: true });
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp);
  });
});

describe("ranged slash (criterion 2)", () => {
  it("flies toward the crosshair, takes 15 HP from the Brute and stops; a second click within 1.5 s fires nothing", async () => {
    // Open ground behind the start: the camera stands in front of the Character and looks along +z.
    const f = await fight({ x: 0, z: 12 });
    const aimBehind = { origin: { x: 0, y: 2.5, z: -4 }, direction: { x: 0, y: 0, z: 1 } };
    const first = act(f, NO_INPUT, { slash: true, aim: aimBehind });
    expect(first.slashLaunched).toBe(true);
    expect(f.combat.slashes).toHaveLength(1);
    wait(f, 0.5);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp - 15);
    expect(f.combat.slashes).toHaveLength(0);
    const second = act(f, NO_INPUT, { slash: true });
    expect(second.slashLaunched).toBe(false);
  });
});

describe("the Brute's strike (criterion 8)", () => {
  it("winds up visibly, takes 25 HP, and strikes no more often than every 1.5 s", async () => {
    const f = await fight({ x: 0, z: -3 });
    const states = wait(f, 0.4).map(() => f.combat.brute?.state);
    expect(states).toContain("winding up");
    wait(f, 0.6);
    expect(f.combat.health.hp).toBe(CHARACTER_MAX_HP - 25);
    wait(f, 1);
    expect(f.combat.health.hp).toBe(CHARACTER_MAX_HP - 25);
    wait(f, 1);
    expect(f.combat.health.hp).toBe(CHARACTER_MAX_HP - 50);
  });

  it("a Character that steps out of reach during the wind-up takes nothing", async () => {
    const f = await fight({ x: 0, z: -3 });
    let guard = 0;
    while (f.combat.brute?.state !== "winding up" && guard++ < 60) act(f);
    expect(f.combat.brute?.state).toBe("winding up");
    wait(f, 0.8, input({ back: true }));
    expect(f.combat.health.hp).toBe(CHARACTER_MAX_HP);
  });
});

describe("Run over (criterion 5)", () => {
  it("at 0 HP shows Run over, then within about 3 s the Character is back at the start with 100 HP", async () => {
    const f = await fight({ x: 0, z: -3 });
    let seconds = 0;
    while (!f.combat.runOver && seconds < 15) {
      act(f, input({ forward: true }));
      seconds += FIXED_DT;
    }
    expect(f.combat.runOver).toBe(true);
    expect(f.combat.health.hp).toBe(0);
    let respawned = false;
    for (let i = 0; i < Math.round(3 / FIXED_DT) && !respawned; i++) respawned = act(f, input({ forward: true })).respawned;
    expect(respawned).toBe(true);
    expect(f.combat.runOver).toBe(false);
    expect(f.combat.health.hp).toBe(CHARACTER_MAX_HP);
    expect(Math.hypot(f.sim.state.position.x, f.sim.state.position.z)).toBeLessThan(0.01);
    const brute = f.combat.brute;
    expect(brute).not.toBeNull();
    expect(Math.hypot(brute!.position.x, brute!.position.z)).toBeGreaterThanOrEqual(15);
  });

  it("End pressed while Run over shows still pauses spawns: no Brute after the respawn", async () => {
    const f = await fight({ x: 0, z: -3 });
    for (let i = 0; i < Math.round(15 / FIXED_DT) && !f.combat.runOver; i++) act(f, input({ forward: true }));
    expect(f.combat.runOver).toBe(true);
    act(f, NO_INPUT, { togglePause: true });
    expect(f.combat.spawnPaused).toBe(true);
    wait(f, 3);
    expect(f.combat.runOver).toBe(false);
    expect(f.combat.brute).toBeNull();
  });
});

describe("landing shockwave (criterion 9)", () => {
  it("a Brute that jumps onto the Character's box lands near it: 10 HP and a push away", async () => {
    // The Character stands on the 3 m box centred at (0, -12); the Brute comes from the open side.
    // Since spec 005 v1.4 a leap that touches the Character's side hits at the touch, and its landing hits nothing more.
    const f = await fight({ x: 0, z: -2 }, { start: { x: 0, z: -12, feetHeight: 3 } });
    let pushedAt = -1;
    let hpAfterPush = 0;
    for (let i = 0; i < Math.round(4 / FIXED_DT) && pushedAt < 0; i++) {
      if (act(f).knockedBack) {
        pushedAt = i;
        hpAfterPush = f.combat.health.hp;
      }
    }
    expect(pushedAt).toBeGreaterThanOrEqual(0);
    expect(hpAfterPush).toBe(CHARACTER_MAX_HP - BRUTE_TUNING.shockwaveDamage);
    expect(wait(f, 0.3).some((e) => e.shockwave?.hitCharacter)).toBe(false);
  });
});

describe("Del and End (criterion 12)", () => {
  it("Del removes the Brute at once and a new one comes about 5 s later", async () => {
    const f = await fight({ x: 30, z: 30 });
    act(f);
    expect(f.combat.brute).not.toBeNull();
    act(f, NO_INPUT, { erase: true });
    expect(f.combat.brute).toBeNull();
    wait(f, 4.8);
    expect(f.combat.brute).toBeNull();
    wait(f, 0.4);
    expect(f.combat.brute).not.toBeNull();
  });

  it("End then Del: no Brute for 10 s while paused; End again brings one at once", async () => {
    const f = await fight({ x: 30, z: 30 });
    act(f);
    act(f, NO_INPUT, { togglePause: true });
    expect(f.combat.spawnPaused).toBe(true);
    act(f, NO_INPUT, { erase: true });
    wait(f, 10);
    expect(f.combat.brute).toBeNull();
    act(f, NO_INPUT, { togglePause: true });
    expect(f.combat.spawnPaused).toBe(false);
    expect(f.combat.brute).not.toBeNull();
  });
});

describe("defeating the Brute (criteria 6 and 11)", () => {
  it("a Character that dodges every wind-up and hits back defeats it; it disappears and a new one comes about 5 s later", async () => {
    const f = await fight({ x: 0, z: -4 });
    let defeated = false;
    let t = 0;
    let dodge = 0;
    while (!defeated && t < 40) {
      if (f.combat.brute?.state === "winding up") dodge = 0.5;
      const move = dodge > 0 ? input({ back: true }) : input({ forward: true });
      defeated = act(f, move, { punch: dodge <= 0, slash: true, aim: aimAt(f) }).bruteDefeated;
      dodge -= FIXED_DT;
      t += FIXED_DT;
    }
    expect(defeated).toBe(true);
    expect(f.combat.brute).toBeNull();
    expect(f.combat.health.hp).toBeGreaterThan(0);
    wait(f, 4.8);
    expect(f.combat.brute).toBeNull();
    wait(f, 0.4);
    expect(f.combat.brute).not.toBeNull();
  });
});
