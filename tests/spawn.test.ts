import { describe, expect, it } from "vitest";
import { OBSTACLES, STAGE_HALF_SIZE } from "../src/sim/config";
import { COURSE_PLATFORMS } from "../src/sim/course";
import { BRUTE } from "../src/sim/enemies/bruteTuning";
import {
  MIN_SPAWN_DISTANCE,
  RESPAWN_DELAY,
  TEST_COURSE_AREA,
  bruteGone,
  initialSpawner,
  randomSpawnPoint,
  runOverRespawn,
  tickSpawner,
  togglePause,
} from "../src/sim/enemies/spawn";

/** A seeded random source, so every run of the test sees the same spots. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

function insideBox(p: { x: number; z: number }, o: { x: number; z: number; width: number; depth: number }, margin: number) {
  return Math.abs(p.x - o.x) <= o.width / 2 + margin && Math.abs(p.z - o.z) <= o.depth / 2 + margin;
}

describe("random Brute spawn spots (spec 004 item 17, criterion 11)", () => {
  it("over 20 spawns: 15 m from the Character, outside the Test Course corner and every obstacle, not all the same", () => {
    expect(MIN_SPAWN_DISTANCE).toBe(15);
    const rng = seeded(42);
    const players = [
      { x: 0, z: 0 },
      { x: 30, z: 25 },
      { x: -40, z: 40 },
      { x: 45, z: -45 },
    ];
    const spots = Array.from({ length: 20 }, (_, i) => {
      const player = players[i % players.length];
      const spot = randomSpawnPoint(rng, player);
      expect(Math.hypot(spot.x - player.x, spot.z - player.z)).toBeGreaterThanOrEqual(15);
      expect(Math.abs(spot.x)).toBeLessThan(STAGE_HALF_SIZE - BRUTE.radius);
      expect(Math.abs(spot.z)).toBeLessThan(STAGE_HALF_SIZE - BRUTE.radius);
      for (const o of [...OBSTACLES, ...COURSE_PLATFORMS]) expect(insideBox(spot, o, BRUTE.radius)).toBe(false);
      const area = TEST_COURSE_AREA;
      const inCourse = spot.x >= area.minX && spot.x <= area.maxX && spot.z >= area.minZ && spot.z <= area.maxZ;
      expect(inCourse).toBe(false);
      return spot;
    });
    const distinct = new Set(spots.map((s) => `${s.x.toFixed(2)},${s.z.toFixed(2)}`));
    expect(distinct.size).toBeGreaterThan(15);
  });

  it("the Test Course corner area covers every course platform", () => {
    for (const p of COURSE_PLATFORMS) {
      expect(p.x - p.width / 2).toBeGreaterThanOrEqual(TEST_COURSE_AREA.minX);
      expect(p.x + p.width / 2).toBeLessThanOrEqual(TEST_COURSE_AREA.maxX);
      expect(p.z - p.depth / 2).toBeGreaterThanOrEqual(TEST_COURSE_AREA.minZ);
      expect(p.z + p.depth / 2).toBeLessThanOrEqual(TEST_COURSE_AREA.maxZ);
    }
  });
});

describe("Brute spawner: respawn, Del and End (spec 004 items 17-19, criterion 12)", () => {
  function runFor(state: ReturnType<typeof initialSpawner>, seconds: number, present: boolean) {
    let s = state;
    let spawned = false;
    for (let t = 0; t < seconds - 1e-9; t += 0.1) {
      const r = tickSpawner(s, 0.1, present);
      s = r.state;
      if (r.spawnNow) {
        spawned = true;
        break;
      }
    }
    return { state: s, spawned };
  }

  it("spawns one Brute when the page loads", () => {
    expect(tickSpawner(initialSpawner(), 0.016, false).spawnNow).toBe(true);
  });

  it("brings a new Brute 5 s after one is defeated or erased, not sooner", () => {
    expect(RESPAWN_DELAY).toBe(5);
    const gone = bruteGone(initialSpawner());
    expect(runFor(gone, 4.8, false).spawned).toBe(false);
    expect(runFor(gone, 5.2, false).spawned).toBe(true);
  });

  it("while paused (End), no new Brute comes, even after 10 s", () => {
    const paused = togglePause(bruteGone(initialSpawner()), false);
    expect(paused.paused).toBe(true);
    expect(runFor(paused, 10, false).spawned).toBe(false);
  });

  it("pressing End again with no Brute on the Stage brings one at once", () => {
    const paused = togglePause(bruteGone(initialSpawner()), false);
    const resumed = togglePause(paused, false);
    expect(resumed.paused).toBe(false);
    expect(tickSpawner(resumed, 0.016, false).spawnNow).toBe(true);
  });

  it("resuming while a Brute is still on the Stage does not add a second one", () => {
    const paused = togglePause(initialSpawner(), true);
    const resumed = togglePause(paused, true);
    expect(tickSpawner(resumed, 0.016, true).spawnNow).toBe(false);
  });

  it("after Run over a new Brute comes at once, unless paused; the pause stays", () => {
    expect(tickSpawner(runOverRespawn(bruteGone(initialSpawner())), 0.016, false).spawnNow).toBe(true);
    const paused = togglePause(initialSpawner(), true);
    const afterRunOver = runOverRespawn(paused);
    expect(afterRunOver.paused).toBe(true);
    expect(runFor(afterRunOver, 10, false).spawned).toBe(false);
  });
});
