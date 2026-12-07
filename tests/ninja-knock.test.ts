/** Spec 007a criteria 3 and 4, reading 5: the knock-away pushes the Ninja in the real physics world. */
import { describe, expect, it } from "vitest";
import type { Vec3 } from "../src/sim/attacks";
import { FIXED_DT, PILLARS, STAGE_HALF_SIZE } from "../src/sim/config";
import { KNOCK_TIME } from "../src/sim/enemies/knock";
import { NinjaActor } from "../src/sim/enemies/ninjaActor";
import { NinjaBody } from "../src/sim/enemies/ninjaBody";
import { createHideSpotFinder } from "../src/sim/enemies/ninjaSpots";
import { NINJA } from "../src/sim/enemies/ninjaTuning";
import type { Vec2 } from "../src/sim/movement";
import { NinjaFight } from "../src/sim/ninjaFight";
import type { CameraView } from "../src/sim/sight";
import { makeSim } from "./helpers";

const FAR_START = { x: -30, z: 0 };

function settle(body: NinjaBody, player: Vec3, seconds = 0.3): void {
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) body.step(null, player, FIXED_DT);
}

/** Steps a knocked body (towards `goal`, which a push ignores) until it is no longer knocked; returns the time. */
function untilLanded(body: NinjaBody, player: Vec3, goal: Vec2 | null = null, seconds = 3.5): number {
  let t = 0;
  while (body.knocked && t < seconds) {
    body.step(goal, player, FIXED_DT);
    t += FIXED_DT;
  }
  return t;
}

/** A camera at `origin` looking straight at `target`. */
function viewAt(origin: Vec3, target: Vec3): CameraView {
  const aim = { x: target.x - origin.x, y: target.y - origin.y, z: target.z - origin.z };
  const length = Math.hypot(aim.x, aim.y, aim.z);
  return { origin, forward: { x: aim.x / length, y: aim.y / length, z: aim.z / length }, halfFovY: (35 * Math.PI) / 180, aspect: 16 / 9 };
}

/** The camera 4 m behind the Character, looking at the Ninja. */
function lookingAt(ninja: Vec3, player: Vec3): CameraView {
  const length = Math.hypot(ninja.x - player.x, ninja.z - player.z) || 1;
  const origin = { x: player.x - ((ninja.x - player.x) / length) * 4, y: player.y + 1.6, z: player.z - ((ninja.z - player.z) / length) * 4 };
  return viewAt(origin, ninja);
}

describe("the Ninja's body is pushed (criteria 3 and 4)", () => {
  it("is pushed about 6 m on open flat ground, knocked in flight and not knocked after landing", async () => {
    const sim = await makeSim({ start: FAR_START });
    const body = new NinjaBody(sim, { x: 20, z: 0 });
    const player = sim.state.position;
    settle(body, player);
    const start = body.position;
    body.knock({ x: 1, z: 0 }, 6);
    expect(body.knocked).toBe(true);
    expect(body.canAct).toBe(false);
    let peak = 0;
    let t = 0;
    while (body.knocked && t < 3) {
      body.step({ x: -20, z: 0 }, player, FIXED_DT); // its goal is ignored while knocked
      peak = Math.max(peak, body.feetHeight);
      t += FIXED_DT;
    }
    expect(peak).toBeGreaterThan(0.2);
    expect(peak).toBeLessThan(1);
    expect(body.knocked).toBe(false);
    expect(t).toBeGreaterThanOrEqual(KNOCK_TIME - 1e-6);
    expect(t).toBeLessThan(KNOCK_TIME + 0.3);
    expect(body.position.x - start.x).toBeGreaterThan(4.5);
    expect(body.position.x - start.x).toBeLessThan(7.5);
    expect(Math.abs(body.position.z - start.z)).toBeLessThan(0.1);
    expect(body.feetHeight).toBeCloseTo(0, 1);
    body.dispose();
  });

  it("stops at a Pillar and does not run up it while knocked", async () => {
    const sim = await makeSim({ start: FAR_START });
    const pillar = PILLARS[0];
    const body = new NinjaBody(sim, { x: pillar.x - 3, z: pillar.z });
    const player = sim.state.position;
    settle(body, player);
    body.knock({ x: 1, z: 0 }, 12);
    let farthest = body.position.x;
    let highest = body.feetHeight;
    while (body.knocked) {
      body.step(null, player, FIXED_DT);
      expect(body.motion).toBe("running");
      farthest = Math.max(farthest, body.position.x);
      highest = Math.max(highest, body.feetHeight);
    }
    expect(farthest).toBeLessThan(pillar.x - pillar.width / 2 - NINJA.radius + 0.05);
    expect(highest).toBeLessThan(1);
    body.dispose();
  });

  it("stops at the Stage wall and never leaves the Stage", async () => {
    const sim = await makeSim({ start: { x: 30, z: 0 } });
    const body = new NinjaBody(sim, { x: -STAGE_HALF_SIZE + 4, z: 0 });
    const player = sim.state.position;
    settle(body, player);
    body.knock({ x: -1, z: 0 }, 12);
    let farthest = body.position.x;
    for (let i = 0; i < 90; i++) {
      body.step(null, player, FIXED_DT);
      farthest = Math.min(farthest, body.position.x);
    }
    expect(farthest).toBeGreaterThan(-STAGE_HALF_SIZE + NINJA.radius - 0.05);
    expect(body.knocked).toBe(false);
    body.dispose();
  });

  it("pushed off a Pillar top it stays knocked while it falls, then lands", async () => {
    const sim = await makeSim({ start: FAR_START });
    const pillar = PILLARS[0];
    const body = new NinjaBody(sim, { x: pillar.x, z: pillar.z }, pillar.height);
    const player = sim.state.position;
    settle(body, player, 0.1);
    body.knock({ x: 1, z: 0 }, 6);
    for (let i = 0; i < Math.round(0.5 / FIXED_DT); i++) body.step(null, player, FIXED_DT);
    expect(body.knocked).toBe(true);
    expect(body.feetHeight).toBeGreaterThan(1);
    untilLanded(body, player);
    expect(body.knocked).toBe(false);
    expect(body.feetHeight).toBeCloseTo(0, 1);
    body.dispose();
  });

  it("a second knock during a push starts a new push (new direction, timer restarts)", async () => {
    const sim = await makeSim({ start: FAR_START });
    const body = new NinjaBody(sim, { x: 20, z: 0 });
    const player = sim.state.position;
    settle(body, player);
    const start = body.position;
    body.knock({ x: 1, z: 0 }, 6);
    for (let i = 0; i < Math.round(0.2 / FIXED_DT); i++) body.step(null, player, FIXED_DT);
    body.knock({ x: 0, z: 1 }, 6);
    for (let i = 0; i < Math.round(0.3 / FIXED_DT); i++) body.step(null, player, FIXED_DT);
    expect(body.knocked).toBe(true); // 0.5 s after the first knock, but only 0.3 s into the second
    untilLanded(body, player);
    expect(body.position.x - start.x).toBeGreaterThan(2);
    expect(body.position.x - start.x).toBeLessThan(4);
    expect(body.position.z - start.z).toBeGreaterThan(4.5);
    expect(body.position.z - start.z).toBeLessThan(7.5);
    body.dispose();
  });
});

describe("a knocked Ninja is knocked out of what it was doing (reading 5)", () => {
  it("running up a wall, it falls off and lands", async () => {
    const sim = await makeSim({ start: { x: 30, z: 40 } });
    const body = new NinjaBody(sim, { x: 0, z: -5 });
    const player = sim.state.position;
    const goal = { x: 0, z: -22 };
    for (let i = 0; i < 180 && !(body.motion === "wall-running" && body.feetHeight > 1); i++) body.step(goal, player, FIXED_DT);
    expect(body.motion).toBe("wall-running");
    body.knock({ x: 0, z: 1 }, 6);
    expect(body.motion).toBe("running");
    let t = 0;
    while (body.knocked && t < 3) {
      body.step(goal, player, FIXED_DT);
      expect(body.motion).toBe("running");
      t += FIXED_DT;
    }
    expect(body.knocked).toBe(false);
    expect(body.feetHeight).toBeCloseTo(0, 1);
    expect(body.position.z).toBeGreaterThan(-9); // in front of the box face it was climbing
    body.dispose();
  });

  it("pulled by its hook, the hook lets go and it falls and lands", async () => {
    const sim = await makeSim({ start: FAR_START });
    const body = new NinjaBody(sim, { x: 12, z: -5 });
    const player = sim.state.position;
    const goal = { x: 48, z: -5 };
    for (let i = 0; i < 120 && !(body.motion === "grappling" && body.feetHeight > 1); i++) body.step(goal, player, FIXED_DT);
    expect(body.motion).toBe("grappling");
    body.knock({ x: -1, z: 0 }, 6);
    expect(body.hookLine).toBeNull();
    expect(body.motion).toBe("running");
    untilLanded(body, player, goal);
    expect(body.knocked).toBe(false);
    expect(body.feetHeight).toBeCloseTo(0, 1);
    body.dispose();
  });

  it("lunging, the lunge ends", async () => {
    const sim = await makeSim();
    const body = new NinjaBody(sim, { x: 6, z: 0 });
    const player = sim.state.position;
    settle(body, player);
    body.startLunge();
    body.step(null, player, FIXED_DT);
    body.knock({ x: 1, z: 0 }, 6);
    expect(body.motion).toBe("running");
    const results = [];
    while (body.knocked) results.push(body.step(null, player, FIXED_DT));
    expect(results.some((r) => r.lungeTouched)).toBe(false);
    body.dispose();
  });

  it("throwing, it throws no shuriken while knocked, then throws again", async () => {
    const sim = await makeSim({ start: { x: 0, z: 32 } });
    const free = (f: Vec3, d: Vec3, m: number): number => sim.freeDistance(f, d, m);
    const ninja = new NinjaActor(sim, { x: 0, z: 20 }, createHideSpotFinder(free));
    const player = sim.state.position;
    const step = (): boolean => ninja.step(player, lookingAt(ninja.position, player), FIXED_DT).thrown !== null;
    // Seen: it starts throwing; its first shuriken is due 0.4 s later. Knock it just before that.
    for (let i = 0; i < Math.round(0.35 / FIXED_DT); i++) expect(step()).toBe(false);
    expect(ninja.state).toBe("throwing");
    const hp = ninja.hp;
    ninja.knock({ x: 0, z: -1 }, 6);
    expect(ninja.knocked).toBe(true);
    let knockedSteps = 0;
    while (ninja.knocked && knockedSteps < 200) {
      expect(step()).toBe(false);
      knockedSteps += 1;
    }
    expect(ninja.knocked).toBe(false);
    expect(knockedSteps).toBeGreaterThan(Math.round(KNOCK_TIME / FIXED_DT) - 2);
    expect(ninja.hp).toBe(hp);
    let thrown = false;
    for (let i = 0; i < 60 && !thrown; i++) thrown = step();
    expect(thrown).toBe(true);
    ninja.dispose();
  });
});

describe("NinjaFight.knock and the view's knocked flag", () => {
  it("does nothing without a Ninja, and shows knocked while a Ninja is pushed", async () => {
    const sim = await makeSim({ start: FAR_START });
    const fight = new NinjaFight(sim, () => 0.5, () => ({ x: 20, z: 0 }));
    expect(fight.view).toBeNull();
    expect(() => fight.knock({ x: 1, z: 0 }, 6)).not.toThrow();
    const view = viewAt({ x: -30, y: 2, z: 6 }, { x: -30, y: 1, z: -10 });
    fight.step(view, FIXED_DT);
    expect(fight.view).not.toBeNull();
    expect(fight.view!.knocked).toBe(false);
    fight.knock({ x: 1, z: 0 }, 6);
    expect(fight.view!.knocked).toBe(true);
    for (let i = 0; i < 2 / FIXED_DT && fight.view!.knocked; i++) fight.step(view, FIXED_DT);
    expect(fight.view!.knocked).toBe(false);
  });
});
