/** Spec 007a-4 behaviours 2 and 3: the debug hooks on a real Simulation and Combat (no browser). */
import { describe, expect, it } from "vitest";
import { Combat, NO_ACTION, type CombatInput } from "../src/sim/combat";
import { BODY_HEIGHT, CHARACTER_RADIUS, FIXED_DT } from "../src/sim/config";
import { createDebugHooks, loadingDebugHooks, type DebugHooks } from "../src/sim/debugHooks";
import { getSpiritStats } from "../src/sim/spiritConfig";
import { BRUTE } from "../src/sim/enemies/bruteTuning";
import { NINJA } from "../src/sim/enemies/ninjaTuning";
import { cameraForward } from "../src/sim/movement";
import { NO_INPUT } from "../src/sim/input";
import type { MoveSet } from "../src/sim/characters";
import type { Simulation } from "../src/sim/simulation";
import { makeSim } from "./helpers";

const SPIRIT_STATS = getSpiritStats();

interface Game {
  readonly sim: Simulation;
  readonly combat: Combat;
  readonly hooks: DebugHooks;
  /** The camera as the hooks set it (radians; the rig's pitch). */
  readonly camera: { yaw: number; pitch: number };
}

const FAR_AWAY = { x: 40, z: 40 };
const feet = (sim: Simulation): number => sim.state.position.y - BODY_HEIGHT / 2;
const flat = (a: { x: number; z: number }, b: { x: number; z: number }): number => Math.hypot(a.x - b.x, a.z - b.z);

/** A game with both Enemies' spawns paused on the first step, so only placed Enemies fight. */
async function game(moves?: MoveSet): Promise<Game> {
  const sim = await makeSim();
  const combat = new Combat(sim, { withNinja: true, moves, pickSpawn: () => FAR_AWAY, pickNinjaSpawn: () => FAR_AWAY });
  const camera = { yaw: 0, pitch: 0.35 };
  const hooks = createDebugHooks({
    sim,
    combat,
    yaw: () => camera.yaw,
    setAim: (yaw, pitch) => {
      camera.yaw = yaw;
      camera.pitch = pitch;
    },
  });
  sim.step({ ...NO_INPUT, yaw: camera.yaw }, FIXED_DT);
  combat.step({ ...NO_ACTION, togglePause: true, toggleNinjaPause: true }, FIXED_DT);
  return { sim, combat, hooks, camera };
}

/** What the player does: `extra` on the first step only; the camera looks the way the hooks aimed it. */
function actions(g: Game, extra: Partial<CombatInput> = {}): CombatInput {
  const p = g.sim.state.position;
  const f = cameraForward(g.camera.yaw);
  const origin = { x: p.x - f.x * 6, y: p.y + 2, z: p.z - f.z * 6 };
  return { ...NO_ACTION, yaw: g.camera.yaw, aim: { origin, direction: { x: f.x, y: 0, z: f.z } }, ...extra };
}

/** Plays `seconds`; returns the Character's lowest HP meanwhile. */
function play(g: Game, seconds: number, first: Partial<CombatInput> = {}): number {
  const steps = Math.round(seconds / FIXED_DT);
  let lowest = g.combat.health.hp;
  for (let i = 0; i < steps; i++) {
    g.sim.step({ ...NO_INPUT, yaw: g.camera.yaw }, FIXED_DT);
    g.combat.step(actions(g, i === 0 ? first : {}), FIXED_DT);
    lowest = Math.min(lowest, g.combat.health.hp);
  }
  return lowest;
}

describe("placeCharacter (behaviour 2, criterion 3)", () => {
  it("puts the Character at x and z in body lengths, standing still on the ground", async () => {
    const g = await game();
    expect(g.hooks.placeCharacter(5, -3)).toEqual({ ok: true });
    play(g, 0.5);
    expect(g.sim.state.position.x / BODY_HEIGHT).toBeCloseTo(5, 2);
    expect(g.sim.state.position.z / BODY_HEIGHT).toBeCloseTo(-3, 2);
    expect(g.sim.state.grounded).toBe(true);
    expect(feet(g.sim)).toBeCloseTo(0, 1);
    expect(Math.hypot(g.sim.state.velocity.x, g.sim.state.velocity.z)).toBe(0);
  });

  it("stands on top of a box when the spot is inside it", async () => {
    const g = await game();
    expect(g.hooks.placeCharacter(0, -12 / BODY_HEIGHT).ok).toBe(true);
    play(g, 0.5);
    expect(g.sim.state.grounded).toBe(true);
    expect(feet(g.sim)).toBeCloseTo(3, 1);
  });

  it("puts it on top of the 13 m finish platform", async () => {
    const g = await game();
    expect(g.hooks.placeCharacter("finish-platform")).toEqual({ ok: true });
    play(g, 0.5);
    expect(g.sim.state.grounded).toBe(true);
    expect(feet(g.sim) / BODY_HEIGHT).toBeCloseTo(13 / BODY_HEIGHT, 1); // about 7.2 body lengths
    expect(g.sim.state.position.x).toBeCloseTo(-36, 2);
    expect(g.sim.state.position.z).toBeCloseTo(29, 2);
  });

  it("with a height, puts the feet there and lets it fall as in play", async () => {
    const g = await game();
    expect(g.hooks.placeCharacter(5, -5, 3).ok).toBe(true);
    expect(feet(g.sim)).toBeGreaterThan(3 * BODY_HEIGHT - 0.05);
    expect(g.sim.state.grounded).toBe(false);
    play(g, 2);
    expect(g.sim.state.grounded).toBe(true);
    expect(feet(g.sim)).toBeCloseTo(0, 1);
  });

  it("stops all motion but keeps health, the combo count and the dash charges (reading 4)", async () => {
    const g = await game("combo-knock");
    expect(g.hooks.placeEnemy("brute", 1).ok).toBe(true);
    expect(g.hooks.holdEnemy("brute", true).ok).toBe(true);
    play(g, FIXED_DT, { punch: true });
    play(g, 0.3); // strike 1 has landed: combo 1
    g.sim.step({ ...NO_INPUT, yaw: g.camera.yaw, dash: true, forward: true }, FIXED_DT);
    expect(g.combat.comboCount).toBe(1);
    const before = { hp: g.combat.health.hp, dash: g.sim.state.dashCharges };
    expect(before.dash).toBeLessThan(2);
    expect(g.hooks.placeCharacter(10, 10).ok).toBe(true);
    expect(g.sim.state.velocity).toEqual({ x: 0, y: 0, z: 0 });
    expect(g.sim.state.dashing).toBe(false);
    expect(g.combat.comboCount).toBe(1);
    expect(g.combat.health.hp).toBe(before.hp);
    expect(g.sim.state.dashCharges).toBe(before.dash);
  });
});

describe("aim (behaviour 2, criterion 4)", () => {
  it("sets the camera yaw and pitch in degrees", async () => {
    const g = await game();
    expect(g.hooks.aim(90, 0)).toEqual({ ok: true });
    expect(g.camera.yaw).toBeCloseTo(Math.PI / 2);
    expect(g.hooks.aim(0, -90).ok).toBe(true);
    expect(g.camera.pitch).toBeGreaterThan(1); // high above, looking down at the ground
    expect(g.hooks.aim(0, 90).ok).toBe(true);
    expect(g.camera.pitch).toBeLessThan(0); // below the look-at point, looking up at the sky
  });

  it("gives each call its own answer, so changing one answer changes no later one", async () => {
    const g = await game();
    const first = g.hooks.aim(0, 0) as { ok: boolean };
    first.ok = false;
    expect(g.hooks.aim(0, 0)).toEqual({ ok: true });
    expect(g.hooks.placeCharacter(5, -5)).toEqual({ ok: true });
  });
});

describe("placeEnemy (behaviour 3, criterion 5)", () => {
  it("puts a full-health Brute that many metres along the camera's flat forward direction", async () => {
    const g = await game();
    g.hooks.aim(90, 0); // forward is -x
    expect(g.hooks.placeEnemy("brute", 3)).toEqual({ ok: true });
    const me = g.sim.state.position;
    const brute = g.combat.brute;
    expect(brute).not.toBeNull();
    expect(brute!.position.x).toBeCloseTo(me.x - 3, 3);
    expect(brute!.position.z).toBeCloseTo(me.z, 3);
    expect(brute!.hp).toBe(BRUTE.maxHp);
    play(g, 0.5);
    expect(g.combat.brute!.feetHeight).toBeCloseTo(0, 1);
  });

  it("replaces the one already there with a fresh one", async () => {
    const g = await game();
    g.hooks.placeEnemy("brute", 1);
    play(g, 0.1, { punch: true }); // the Test Character's punch hits it
    expect(g.combat.brute!.hp).toBeLessThan(BRUTE.maxHp);
    expect(g.hooks.placeEnemy("brute", 5).ok).toBe(true);
    expect(g.combat.brute!.hp).toBe(BRUTE.maxHp);
    expect(flat(g.combat.brute!.position, g.sim.state.position)).toBeCloseTo(5, 3);
  });

  it("puts the Ninja in front too, and works while spawns are paused (reading 5)", async () => {
    const g = await game();
    expect(g.combat.ninjaSpawnPaused).toBe(true);
    expect(g.hooks.placeEnemy("ninja", 4)).toEqual({ ok: true });
    const f = cameraForward(0);
    const me = g.sim.state.position;
    expect(g.combat.ninja!.position.x).toBeCloseTo(me.x + f.x * 4, 3);
    expect(g.combat.ninja!.position.z).toBeCloseTo(me.z + f.z * 4, 3);
    expect(g.combat.ninja!.hp).toBe(NINJA.maxHp);
  });

  it("puts an Enemy just touching the Character for a distance too small (reading 2), inside the punch's reach", async () => {
    const g = await game();
    expect(g.hooks.placeEnemy("ninja", 0).ok).toBe(true);
    const gap = flat(g.combat.ninja!.position, g.sim.state.position);
    expect(gap).toBeGreaterThanOrEqual(CHARACTER_RADIUS + NINJA.radius);
    expect(gap).toBeLessThan(CHARACTER_RADIUS + NINJA.radius + 0.1);
    expect(g.hooks.holdEnemy("ninja", true).ok).toBe(true);
    play(g, 0.1, { punch: true });
    expect(g.combat.ninja!.hp).toBeLessThan(NINJA.maxHp);
  });

  it("puts an Enemy on top of a box when the spot is inside it", async () => {
    const g = await game();
    g.hooks.placeCharacter(0, -6 / BODY_HEIGHT); // the first box (z -15..-9) is 6 m ahead of the Character
    expect(g.hooks.placeEnemy("brute", 6).ok).toBe(true);
    g.hooks.holdEnemy("brute", true); // free, it would jump down at once
    play(g, 0.5);
    expect(g.combat.brute!.feetHeight).toBeCloseTo(3, 1);
  });
});

describe("holdEnemy (behaviour 3, criterion 6)", () => {
  it("a free Brute 5 m away walks up and strikes (control case)", async () => {
    const g = await game();
    g.hooks.placeEnemy("brute", 5);
    const start = g.combat.brute!.position;
    const lowest = play(g, 3);
    expect(flat(g.combat.brute!.position, start)).toBeGreaterThan(1);
    expect(Math.min(lowest, play(g, 7))).toBeLessThan(g.combat.health.maxHp);
  });

  it("a held Brute stays where it is for 10 s and does nothing", async () => {
    const g = await game();
    g.hooks.placeEnemy("brute", 5);
    expect(g.hooks.holdEnemy("brute", true)).toEqual({ ok: true });
    expect(g.combat.bruteHeld).toBe(true);
    play(g, 0.5);
    const start = g.combat.brute!.position;
    expect(play(g, 10)).toBe(g.combat.health.maxHp);
    expect(flat(g.combat.brute!.position, start)).toBeLessThan(0.05);
  });

  it("a free Ninja 6 m away moves on its own (control case)", async () => {
    const g = await game();
    g.hooks.placeEnemy("ninja", 6);
    const start = g.combat.ninja!.position;
    const lowest = play(g, 10);
    const moved = g.combat.ninja ? flat(g.combat.ninja.position, start) : Infinity;
    expect(moved > 1 || lowest < g.combat.health.maxHp).toBe(true);
  });

  it("a held Ninja stays where it is for 10 s and does nothing", async () => {
    const g = await game();
    g.hooks.placeEnemy("ninja", 6);
    expect(g.hooks.holdEnemy("ninja", true)).toEqual({ ok: true });
    expect(g.combat.ninjaHeld).toBe(true);
    play(g, 0.5);
    const start = g.combat.ninja!.position;
    expect(play(g, 10)).toBe(g.combat.health.maxHp);
    expect(flat(g.combat.ninja!.position, start)).toBeLessThan(0.05);
    expect(g.combat.shurikens).toHaveLength(0);
  });

  it("a held Enemy's F3 state reads held, never one of its own plans, and its own state comes back on release", async () => {
    const g = await game();
    g.hooks.placeEnemy("ninja", 3);
    g.hooks.placeEnemy("brute", 6);
    g.hooks.holdEnemy("ninja", true);
    g.hooks.holdEnemy("brute", true);
    for (let i = 0; i < 4; i += 1) {
      play(g, 0.5);
      expect(g.combat.ninja!.state).toBe("held");
      expect(g.combat.brute!.state).toBe("held");
    }
    g.hooks.holdEnemy("ninja", false);
    g.hooks.holdEnemy("brute", false);
    play(g, 0.5);
    expect(g.combat.ninja!.state).not.toBe("held");
    expect(g.combat.brute!.state).not.toBe("held");
  });

  it("a held Brute still takes blows and the kick, flies, lands and is held where it landed", async () => {
    const g = await game("combo-knock");
    g.hooks.placeEnemy("brute", 1);
    g.hooks.holdEnemy("brute", true);
    play(g, FIXED_DT, { punch: true });
    play(g, 0.3); // spec 015a: the strike lands a moment after the click
    expect(g.combat.brute!.hp).toBeLessThan(BRUTE.maxHp);
    expect(g.combat.brute!.stunned).toBe(true);
    play(g, 1.5); // the stun wears off
    const before = g.combat.brute!.position;
    play(g, 0.1, { slash: true }); // RMB: the kick (spec 015a version 5)
    play(g, 0.25); // it lands a moment after the click
    expect(g.combat.brute!.knocked).toBe(true);
    play(g, 2.5);
    expect(g.combat.brute!.knocked).toBe(false);
    const landed = g.combat.brute!.position;
    expect(flat(landed, before)).toBeGreaterThan(2);
    play(g, 5);
    expect(flat(g.combat.brute!.position, landed)).toBeLessThan(0.05);
    expect(g.combat.bruteHeld).toBe(true);
    expect(g.combat.health.hp).toBe(g.combat.health.maxHp);
  });

  it("let go, the Brute fights again", async () => {
    const g = await game();
    g.hooks.placeEnemy("brute", 5);
    g.hooks.holdEnemy("brute", true);
    play(g, 1);
    expect(g.hooks.holdEnemy("brute", false)).toEqual({ ok: true });
    expect(g.combat.bruteHeld).toBe(false);
    const start = g.combat.brute!.position;
    play(g, 3);
    expect(flat(g.combat.brute!.position, start)).toBeGreaterThan(1);
  });

  it("a fresh placeEnemy is not held, and a held line reads no without that Enemy (reading 6)", async () => {
    const g = await game();
    expect(g.combat.bruteHeld).toBe(false);
    g.hooks.placeEnemy("brute", 5);
    g.hooks.holdEnemy("brute", true);
    g.hooks.placeEnemy("brute", 5);
    expect(g.combat.bruteHeld).toBe(false);
  });
});

describe("wrong arguments (criterion 7)", () => {
  it("return ok: false with a reason, change nothing and never throw", async () => {
    const g = await game();
    g.hooks.placeEnemy("brute", 5);
    const me = g.sim.state.position;
    const brute = g.combat.brute!.position;
    const camera = { ...g.camera };
    const h = g.hooks as unknown as Record<string, (...args: unknown[]) => unknown>;
    const calls: [string, unknown[]][] = [
      ["placeCharacter", []],
      ["placeCharacter", ["5", 1]],
      ["placeCharacter", [Number.NaN, 0]],
      ["placeCharacter", [1, Infinity]],
      ["placeCharacter", [30, 0]], // 54 m: past the wall
      ["placeCharacter", [1, 1, "high"]],
      ["placeCharacter", ["nowhere"]],
      ["aim", [0]],
      ["aim", ["a", 0]],
      ["aim", [0, 95]],
      ["placeEnemy", ["dragon", 2]],
      ["placeEnemy", ["brute", "2"]],
      ["placeEnemy", ["brute", 60]], // past the wall
      ["holdEnemy", ["brute", "yes"]],
      ["holdEnemy", ["ninja", true]], // no Ninja on the Stage
      ["holdEnemy", ["wolf", true]],
    ];
    for (const [name, args] of calls) {
      const result = h[name](...args) as { ok: boolean; reason?: unknown };
      expect(result.ok, `${name}(${JSON.stringify(args)})`).toBe(false);
      expect(typeof result.reason).toBe("string");
    }
    expect(g.sim.state.position).toEqual(me);
    expect(g.combat.brute!.position).toEqual(brute);
    expect(g.combat.ninja).toBeNull();
    expect(g.camera).toEqual(camera);
  });
});

describe("setKi (spec 007b reading 14, the user's ruling in 007a-4 reading 8)", () => {
  it("sets Spirit Warrior's ki to the given value, 0 to the maximum, and leaves the rest alone", async () => {
    const g = await game("combo-knock");
    const spot = g.sim.state.position;
    expect(g.hooks.setKi(10)).toEqual({ ok: true });
    expect(g.combat.ki?.ki).toBe(10);
    expect(g.hooks.setKi(0)).toEqual({ ok: true });
    expect(g.combat.ki?.ki).toBe(0);
    expect(g.hooks.setKi(SPIRIT_STATS.kiMax)).toEqual({ ok: true });
    expect(g.combat.ki?.ki).toBe(SPIRIT_STATS.kiMax);
    expect(g.sim.state.position).toEqual(spot);
  });

  it("refuses a value that is not a number from 0 to the maximum, and changes nothing", async () => {
    const g = await game("combo-knock");
    g.hooks.setKi(40);
    for (const value of [-1, SPIRIT_STATS.kiMax + 1, "50", Number.NaN, Infinity, undefined]) {
      const result = g.hooks.setKi(value);
      expect(result.ok, String(value)).toBe(false);
      expect(g.combat.ki?.ki).toBe(40);
    }
  });

  it("refuses for the Test Character, which has no ki", async () => {
    const g = await game();
    const result = g.hooks.setKi(50);
    expect(result.ok).toBe(false);
    expect(g.combat.ki).toBeNull();
  });

  it("answers still loading before the game is set up", () => {
    expect(loadingDebugHooks().setKi(50)).toEqual({ ok: false, reason: "the game is still loading" });
  });
});
