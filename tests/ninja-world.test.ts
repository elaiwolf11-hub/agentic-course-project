/** Spec 006: the Ninja in the real physics world: wall-run, hook, lunge, shurikens, keys and spawns. */
import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, CHARACTER_RADIUS, FIXED_DT, OBSTACLES, PILLARS, RUN_SPEED } from "../src/sim/config";
import { Combat, NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { NinjaBody, capsuleGap, hookTarget } from "../src/sim/enemies/ninjaBody";
import { NINJA_TUNING as T } from "../src/sim/enemies/ninjaTuning";
import { MIN_SPAWN_DISTANCE, TEST_COURSE_AREA, randomSpawnPoint } from "../src/sim/enemies/spawn";
import { stepShuriken, throwShuriken } from "../src/sim/enemies/shuriken";
import { initialHealth, isDead, takeDamage } from "../src/sim/health";
import { NO_INPUT } from "../src/sim/input";
import type { Vec2 } from "../src/sim/movement";
import { inShadow, isSeen, type CameraView } from "../src/sim/sight";
import { NINJA } from "../src/sim/enemies/ninjaTuning";
import type { Simulation } from "../src/sim/simulation";
import { makeSim } from "./helpers";

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/** The camera behind the Character at the start, looking along -z (yaw 0), a little down. */
const VIEW_AHEAD: CameraView = (() => {
  const length = Math.hypot(0.2, 1);
  return { origin: { x: 0, y: 2.5, z: 6 }, forward: { x: 0, y: -0.2 / length, z: -1 / length }, halfFovY: (35 * Math.PI) / 180, aspect: 16 / 9 };
})();
const LOOK: CombatInput = { ...NO_ACTION, view: VIEW_AHEAD, aim: { origin: VIEW_AHEAD.origin, direction: VIEW_AHEAD.forward } };
type V3 = { x: number; y: number; z: number };

interface NinjaFightSetup {
  readonly sim: Simulation;
  readonly combat: Combat;
}

/** A fight with the Ninja only (the Brute erased and its spawns paused at once); the first Ninja spawns at `spot`. */
async function ninjaFight(spot: Vec2, start?: Vec2): Promise<NinjaFightSetup> {
  const sim = await makeSim(start ? { start } : undefined);
  let first = true;
  const combat = new Combat(sim, {
    random: seeded(3),
    withNinja: true,
    pickSpawn: () => ({ x: 45, z: -45 }),
    pickNinjaSpawn: (random, player) => {
      if (!first) return randomSpawnPoint(random, player);
      first = false;
      return spot;
    },
  });
  combat.step(LOOK, FIXED_DT);
  combat.step({ ...LOOK, erase: true, togglePause: true }, FIXED_DT);
  return { sim, combat };
}

function steps(combat: Combat, input: CombatInput, seconds: number): void {
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) combat.step(input, FIXED_DT);
}

/** The Character standing still while the fight runs. */
function stepAll(sim: Simulation, combat: Combat, input: CombatInput, seconds: number): CombatEvents[] {
  const events: CombatEvents[] = [];
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    sim.step(NO_INPUT, FIXED_DT);
    events.push(combat.step(input, FIXED_DT));
  }
  return events;
}

describe("two Enemies never spawn inside each other (code review 2026-12-04)", () => {
  it("a Brute that respawns where the Ninja stands is placed elsewhere", async () => {
    const sim = await makeSim({ start: { x: 0, z: 40 } });
    const ninjaSpot = { x: 30, z: 20 };
    // The first Brute spawns far off; every later pick lands on the Ninja's spot of the moment, once.
    let calls = 0;
    const onNinja = (): Vec2 => {
      calls += 1;
      if (calls === 1) return { x: -30, z: -30 };
      const n = combat.ninja;
      return calls === 2 && n ? { x: n.position.x, z: n.position.z } : { x: -20, z: 30 };
    };
    const combat: Combat = new Combat(sim, { random: seeded(5), withNinja: true, pickSpawn: onNinja, pickNinjaSpawn: () => ninjaSpot });
    combat.step({ ...LOOK, toggleNinjaPause: false }, FIXED_DT);
    expect(combat.ninja).not.toBeNull();
    combat.step({ ...LOOK, erase: true }, FIXED_DT);
    let brute = combat.brute;
    for (let i = 0; i < 8 / FIXED_DT && !brute; i++) {
      combat.step(LOOK, FIXED_DT);
      brute = combat.brute;
    }
    expect(brute).not.toBeNull();
    const ninja = combat.ninja!;
    expect(Math.hypot(brute!.position.x - ninja.position.x, brute!.position.z - ninja.position.z)).toBeGreaterThanOrEqual(4);
  });
});

describe("standing still (code review 2026-12-04)", () => {
  it("a Ninja standing on open ground can act on every step", async () => {
    const sim = await makeSim({ start: { x: 30, z: 40 } });
    const body = new NinjaBody(sim, { x: 30, z: 20 });
    for (let i = 0; i < 30; i++) body.step(null, sim.state.position, FIXED_DT);
    let idle = 0;
    for (let i = 0; i < 120; i++) {
      body.step(null, sim.state.position, FIXED_DT);
      if (!body.canAct) idle += 1;
    }
    expect(idle).toBe(0);
    body.dispose();
  });
});

describe("wall-run (item 17)", () => {
  it("blocked by the first box, it runs up the face at about its run speed and ends up past it", async () => {
    const sim = await makeSim({ start: { x: 30, z: 40 } });
    const body = new NinjaBody(sim, { x: 0, z: -5 });
    const box = OBSTACLES[0];
    const feet: number[] = [];
    for (let i = 0; i < 180; i++) {
      body.step({ x: 0, z: -22 }, sim.state.position, FIXED_DT);
      if (body.motion === "wall-running") feet.push(body.feetHeight);
    }
    expect(feet.length).toBeGreaterThan(2);
    const rise = (feet[feet.length - 1] - feet[0]) / ((feet.length - 1) * FIXED_DT);
    expect(rise).toBeGreaterThan(RUN_SPEED * 0.8);
    expect(rise).toBeLessThan(RUN_SPEED * 1.2);
    expect(Math.max(...feet)).toBeGreaterThanOrEqual(box.height - 0.5);
    expect(body.position.z).toBeLessThan(box.z - box.depth / 2);
    body.dispose();
  });

  it("stands on the top after climbing a Pillar when its goal is on it", async () => {
    const sim = await makeSim({ start: { x: -30, z: 0 } });
    const pillar = PILLARS[0];
    const body = new NinjaBody(sim, { x: pillar.x - 4, z: pillar.z });
    for (let i = 0; i < 120; i++) body.step({ x: pillar.x, z: pillar.z }, sim.state.position, FIXED_DT);
    expect(body.feetHeight).toBeGreaterThan(pillar.height - 0.1);
    body.dispose();
  });
});

describe("grappling hook (item 18)", () => {
  it("hooks the near edge of a top at least 8 m closer, within 30 m, with a clear line", async () => {
    const sim = await makeSim();
    const free = (f: V3, d: V3, m: number): number => sim.freeDistance(f, d, m);
    const pillar = PILLARS[2];
    const target = hookTarget({ x: 12, y: 0.92, z: -5 }, { x: 48, z: -5 }, free);
    expect(target).not.toBeNull();
    expect(target!.anchor.x).toBeCloseTo(pillar.x - pillar.width / 2);
    expect(target!.anchor.y).toBeGreaterThan(pillar.height);
    expect(hookTarget({ x: 40, y: 0.92, z: -5 }, { x: 48, z: -5 }, free)).toBeNull(); // under 15 m to go
  });

  it("pulls it along the line at about 30 m/s onto the top, with the line shown", async () => {
    const sim = await makeSim({ start: { x: -30, z: 0 } });
    const pillar = PILLARS[2];
    const body = new NinjaBody(sim, { x: 12, z: -5 });
    const path: V3[] = [];
    let line = false;
    for (let i = 0; i < 120; i++) {
      body.step({ x: 48, z: -5 }, sim.state.position, FIXED_DT);
      if (body.motion === "grappling") {
        path.push(body.position);
        line ||= body.hookLine !== null;
      }
      if (path.length > 0 && body.motion !== "grappling") break;
    }
    expect(line).toBe(true);
    expect(path.length).toBeGreaterThan(5);
    const speeds = path.slice(1).map((p, i) => Math.hypot(p.x - path[i].x, p.y - path[i].y, p.z - path[i].z) / FIXED_DT);
    for (const s of speeds) expect(s).toBeCloseTo(T.grappleSpeed, 0);
    for (let i = 0; i < 6; i++) body.step(null, sim.state.position, FIXED_DT);
    expect(body.feetHeight).toBeCloseTo(pillar.height, 0);
    body.dispose();
  });
  it("the pull does not pass through a Character standing in its path (code review 2026-12-04)", async () => {
    const sim = await makeSim({ start: { x: 13.5, z: -5 } });
    const body = new NinjaBody(sim, { x: 12, z: -5 });
    let pulled = false;
    let closest = Infinity;
    for (let i = 0; i < 120; i++) {
      body.step({ x: 48, z: -5 }, sim.state.position, FIXED_DT);
      pulled ||= body.motion === "grappling";
      closest = Math.min(closest, capsuleGap(body.position, sim.state.position, CHARACTER_RADIUS, BODY_HEIGHT / 2 - CHARACTER_RADIUS));
    }
    expect(pulled).toBe(true);
    expect(closest).toBeGreaterThan(-0.02);
    body.dispose();
  });
});

describe("the assassination in a fight (items 10 to 12)", () => {
  it("a ready Ninja behind the camera stalks in, lunges and takes exactly 35 HP once", async () => {
    const { sim, combat } = await ninjaFight({ x: 0, z: 20 });
    let hpAtHit: number | null = null;
    let lunges = 0;
    for (let i = 0; i < 4 / FIXED_DT && hpAtHit === null; i++) {
      sim.step(NO_INPUT, FIXED_DT);
      const e = combat.step(LOOK, FIXED_DT);
      if (e.ninjaLunged) lunges += 1;
      if (e.assassinationHit) hpAtHit = combat.health.hp;
    }
    expect(lunges).toBe(1);
    // From 100 HP the Character is left at 65 (afterwards, seen in front of the camera, it throws).
    expect(hpAtHit).toBe(65);
  });

  it("a lunge on a Character with exactly 35 HP ends the Run; at 36 HP it does not (spec 006b v1.1 item 10)", () => {
    expect(T.assassinateDamage).toBe(35);
    expect(isDead(takeDamage({ ...initialHealth(), hp: 35 }, T.assassinateDamage))).toBe(true);
    expect(isDead(takeDamage({ ...initialHealth(), hp: 36 }, T.assassinateDamage))).toBe(false);
  });

  it("two lunges start at least 8 s apart", async () => {
    const { sim, combat } = await ninjaFight({ x: 0, z: 20 });
    const events = stepAll(sim, combat, LOOK, 14);
    const starts = events.map((e, i) => (e.ninjaLunged ? i * FIXED_DT : -1)).filter((t) => t >= 0);
    expect(starts.length).toBeGreaterThanOrEqual(1);
    for (let i = 1; i < starts.length; i++) expect(starts[i] - starts[i - 1]).toBeGreaterThanOrEqual(T.assassinateCooldown - 0.05);
  });
});

describe("hiding after a lunge (item 9, verify round 1 C2)", () => {
  it("it settles in the shadow nearest the Character, not at a far Pillar", async () => {
    // The camera looks away (-z from z = -40), so nothing near the Character is in the picture.
    const away: CameraView = { origin: { x: 0, y: 2.5, z: -40 }, forward: { x: 0, y: 0, z: -1 }, halfFovY: VIEW_AHEAD.halfFovY, aspect: VIEW_AHEAD.aspect };
    const look: CombatInput = { ...NO_ACTION, view: away, aim: { origin: away.origin, direction: away.forward } };
    const { sim, combat } = await ninjaFight({ x: 0, z: 20 });
    const hitAt = stepAll(sim, combat, look, 6).findIndex((e) => e.assassinationHit);
    expect(hitAt).toBeGreaterThanOrEqual(0);
    stepAll(sim, combat, look, 5);
    const ninja = combat.ninja!;
    const me = sim.state.position;
    expect(ninja.state).toBe("hiding");
    expect(ninja.inShadow).toBe(true);
    // The nearest shadow at least 10 m from the start is about 10 m away (behind the Pillar at (10, 8)).
    expect(Math.hypot(ninja.position.x - me.x, ninja.position.z - me.z)).toBeLessThan(14);
  });

  it("it stands in the thin shadow beside a box when that is the nearest (verify round 2)", async () => {
    const away: CameraView = { origin: { x: 0, y: 2.5, z: -40 }, forward: { x: 0, y: 0, z: -1 }, halfFovY: VIEW_AHEAD.halfFovY, aspect: VIEW_AHEAD.aspect };
    const look: CombatInput = { ...NO_ACTION, view: away, aim: { origin: away.origin, direction: away.forward } };
    const { sim, combat } = await ninjaFight({ x: 0, z: 25 }, { x: 2.6, z: 5.2 });
    const hitAt = stepAll(sim, combat, look, 6).findIndex((e) => e.assassinationHit);
    expect(hitAt).toBeGreaterThanOrEqual(0);
    stepAll(sim, combat, look, 6);
    const ninja = combat.ninja!;
    const me = sim.state.position;
    expect(ninja.state).toBe("hiding");
    expect(ninja.inShadow).toBe(true);
    // The shadow on the west side of the box at (0, -12) is about 15 to 17 m away; the Pillars are 30 m.
    expect(Math.hypot(ninja.position.x - me.x, ninja.position.z - me.z)).toBeLessThan(18);
  });
});

describe("shurikens (items 13 and 14)", () => {
  it("seen in sun, it throws instead of lunging and each hit takes 8 HP", async () => {
    const { sim, combat } = await ninjaFight({ x: 8, z: -20 });
    const events = stepAll(sim, combat, LOOK, 3);
    expect(events.some((e) => e.ninjaLunged)).toBe(false);
    expect(combat.ninja?.state).toBe("throwing");
    const hits = events.filter((e) => e.shurikenHit).length;
    expect(hits).toBeGreaterThanOrEqual(2);
    expect(combat.health.hp).toBe(100 - 8 * hits);
  });

  it("flies at 25 m/s and stops at a box in its way", async () => {
    const sim = await makeSim();
    const obstacle = (f: V3, d: V3, m: number): number => sim.freeDistance(f, d, m);
    const far = { id: 0, position: { x: 0, y: 0.9, z: 40 }, radius: 0.4, halfHeight: 0.9 };
    let s = throwShuriken(1, { x: 0, y: 1, z: -25 }, { x: 0, y: 1, z: 0 });
    const start = s!.position.z;
    s = stepShuriken(s!, FIXED_DT, far, obstacle).shuriken;
    expect((s!.position.z - start) / FIXED_DT).toBeCloseTo(T.shurikenSpeed, 3);
    let alive = 0;
    while (s) {
      s = stepShuriken(s, FIXED_DT, far, obstacle).shuriken;
      alive += 1;
    }
    // The first box spans z -15 to -9: it stops there, about 10 m from the throw.
    expect(alive * FIXED_DT * T.shurikenSpeed).toBeLessThan(11);
  });

  it("stops at the ground when it misses downward (spec 006c v1.1 item 2)", async () => {
    const sim = await makeSim();
    const obstacle = (f: V3, d: V3, m: number): number => sim.freeDistance(f, d, m);
    const far = { id: 0, position: { x: 0, y: 0.9, z: 200 }, radius: 0.4, halfHeight: 0.9 };
    // Open ground at x 30: from 1 m up, aimed 1 m down over 5 m ahead, it meets the ground about 5 m out.
    let s = throwShuriken(1, { x: 30, y: 1, z: 20 }, { x: 30, y: 0, z: 25 });
    let lowest = s!.position.y;
    let steps = 0;
    while (s) {
      s = stepShuriken(s, FIXED_DT, far, obstacle).shuriken;
      if (s) lowest = Math.min(lowest, s.position.y);
      steps += 1;
    }
    expect(lowest).toBeGreaterThanOrEqual(-0.01);
    expect(steps * FIXED_DT * T.shurikenSpeed).toBeLessThan(7);
  });
});

describe("test keys and spawns (items 19 and 20)", () => {
  it("Insert erases the Ninja; a new one comes about 5 s later; Home pauses; Del only erases the Brute", async () => {
    const { combat } = await ninjaFight({ x: 30, z: 30 });
    expect(combat.ninja).not.toBeNull();
    combat.step({ ...LOOK, erase: true }, FIXED_DT);
    expect(combat.ninja).not.toBeNull();
    combat.step({ ...LOOK, eraseNinja: true }, FIXED_DT);
    expect(combat.ninja).toBeNull();
    steps(combat, LOOK, 4.9);
    expect(combat.ninja).toBeNull();
    steps(combat, LOOK, 0.2);
    expect(combat.ninja).not.toBeNull();
    combat.step({ ...LOOK, toggleNinjaPause: true }, FIXED_DT);
    combat.step({ ...LOOK, eraseNinja: true }, FIXED_DT);
    expect(combat.ninjaSpawnPaused).toBe(true);
    steps(combat, LOOK, 10);
    expect(combat.ninja).toBeNull();
    combat.step({ ...LOOK, toggleNinjaPause: true }, FIXED_DT);
    expect(combat.ninja).not.toBeNull();
    expect(combat.spawnPaused).toBe(true); // End (Brute) untouched by Home
  });

  it("spawn spots are 15 m or more away, outside the course corner, boxes and Pillars, and differ", () => {
    const random = seeded(11);
    const spots = Array.from({ length: 20 }, () => randomSpawnPoint(random, { x: 0, z: 0 }));
    for (const s of spots) {
      expect(Math.hypot(s.x, s.z)).toBeGreaterThanOrEqual(MIN_SPAWN_DISTANCE);
      const inCorner = s.x >= TEST_COURSE_AREA.minX && s.x <= TEST_COURSE_AREA.maxX && s.z >= TEST_COURSE_AREA.minZ && s.z <= TEST_COURSE_AREA.maxZ;
      expect(inCorner).toBe(false);
      for (const o of [...OBSTACLES, ...PILLARS]) {
        expect(Math.abs(s.x - o.x) <= o.width / 2 && Math.abs(s.z - o.z) <= o.depth / 2).toBe(false);
      }
    }
    expect(new Set(spots.map((s) => `${s.x},${s.z}`)).size).toBeGreaterThan(1);
  });
});

describe("attacks on two Enemies (item 21)", () => {
  it("a punch reaches the Ninja: 60 HP, 10 per punch; being hit makes it throw", async () => {
    const { combat } = await ninjaFight({ x: 0, z: -1.5 });
    expect(combat.ninja?.hp).toBe(60);
    combat.step({ ...LOOK, punch: true }, FIXED_DT);
    expect(combat.ninja?.hp).toBe(50);
    combat.step(LOOK, FIXED_DT);
    expect(combat.ninja?.state).toBe("throwing");
  });
});

describe("two Enemies never share a spot", () => {
  it("a Ninja spawn on top of the Brute is picked again, away from it", async () => {
    const sim = await makeSim();
    const picks: Vec2[] = [{ x: 30, z: 0 }, { x: -30, z: 0 }];
    const combat = new Combat(sim, {
      random: seeded(5),
      withNinja: true,
      pickSpawn: () => ({ x: 30, z: 0 }),
      pickNinjaSpawn: () => picks.shift() ?? { x: -30, z: 10 },
    });
    combat.step(LOOK, FIXED_DT);
    expect(combat.brute).not.toBeNull();
    const ninja = combat.ninja;
    expect(ninja).not.toBeNull();
    expect(Math.hypot((ninja?.position.x ?? 0) - 30, ninja?.position.z ?? 0)).toBeGreaterThan(4);
  });
});

describe("a stalk spot on a Pillar (spec 006b items 7 and 8, criterion 5)", () => {
  it("a ready Ninja does not stay on the Pillar top: within 10 s it is on open ground or has lunged", async () => {
    const pillar = PILLARS[0];
    // The Character stands still 8 m from the Pillar; the camera behind it faces away from the Pillar,
    // so the stalk spot (8 m behind the Character on the camera's side) falls on the Pillar.
    const away: CameraView = { origin: { x: pillar.x, y: 2.5, z: pillar.z + 3 }, forward: { x: 0, y: 0, z: 1 }, halfFovY: VIEW_AHEAD.halfFovY, aspect: VIEW_AHEAD.aspect };
    const look: CombatInput = { ...NO_ACTION, view: away, aim: { origin: away.origin, direction: away.forward } };
    // The Ninja starts 20 m beyond the Pillar: it hooks onto the Pillar's top on its way to the stalk spot.
    const { sim, combat } = await ninjaFight({ x: pillar.x, z: pillar.z - 20 }, { x: pillar.x, z: pillar.z + 8 });
    const events = stepAll(sim, combat, look, 10);
    const lunged = events.some((e) => e.ninjaLunged);
    expect(lunged || combat.ninja!.feetHeight < 0.5).toBe(true);
  });
});

describe("the panel's seen and in-shadow match where the Ninja stands (006b C1.7, round 2)", () => {
  it("after every step, seen and in shadow are judged at its position after that step's move", async () => {
    const headDrop = 0.05;
    let stale = 0;
    let flips = 0;
    for (const [spot, seconds] of [[{ x: 0, z: -9 }, 8], [{ x: 0, z: 20 }, 12], [{ x: 8, z: -20 }, 8], [{ x: -12, z: 4 }, 12]] as const) {
      const { sim, combat } = await ninjaFight(spot);
      const free = (from: V3, d: V3, max: number): number => sim.freeDistance(from, d, max);
      let last: boolean | null = null;
      for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
        combat.step(LOOK, FIXED_DT);
        const n = combat.ninja;
        if (!n) continue;
        const p = n.position;
        const head = { x: p.x, y: p.y + NINJA.height / 2 - headDrop, z: p.z };
        if (last !== null && last !== n.seen) flips++;
        last = n.seen;
        if (n.seen !== isSeen(p, VIEW_AHEAD, free, head) || n.inShadow !== inShadow(head, free)) stale++;
      }
    }
    expect(flips).toBeGreaterThan(0);
    expect(stale).toBe(0);
  });
});
