/** Spec 004: where the Brute spawns, and when (load, defeat, Del, End, Run over). Plain logic. */
import { OBSTACLES, PILLARS, STAGE_HALF_SIZE, type ObstacleSpec } from "../config";
import { COURSE_PLATES, COURSE_PLATFORMS, PLATE_SIZE } from "../course";
import type { Vec2 } from "../movement";
import { BRUTE } from "./bruteTuning";

export const MIN_SPAWN_DISTANCE = 15;
/** Seconds after a defeat or an erase (Del) before the next Brute comes. */
export const RESPAWN_DELAY = 5;
/** Extra room kept around obstacles and the walls, on top of the Brute's own radius, in metres. */
const CLEARANCE = 1;
/** Margin around the course platforms and plates that still counts as the Test Course corner. */
const COURSE_MARGIN = 2;
const TRIES = 500;
const TIMER_EPSILON = 1e-9;

export interface Area {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

/** The Test Course corner: every course platform and Pressure Plate, plus a margin. No Brute spawns here. */
export const TEST_COURSE_AREA: Area = (() => {
  const boxes = [
    ...COURSE_PLATFORMS.map((p) => ({ x: p.x, z: p.z, hw: p.width / 2, hd: p.depth / 2 })),
    ...COURSE_PLATES.map((p) => ({ x: p.x, z: p.z, hw: PLATE_SIZE / 2, hd: PLATE_SIZE / 2 })),
  ];
  return {
    minX: Math.min(...boxes.map((b) => b.x - b.hw)) - COURSE_MARGIN,
    maxX: Math.max(...boxes.map((b) => b.x + b.hw)) + COURSE_MARGIN,
    minZ: Math.min(...boxes.map((b) => b.z - b.hd)) - COURSE_MARGIN,
    maxZ: Math.max(...boxes.map((b) => b.z + b.hd)) + COURSE_MARGIN,
  };
})();

function inArea(p: Vec2, a: Area): boolean {
  return p.x >= a.minX && p.x <= a.maxX && p.z >= a.minZ && p.z <= a.maxZ;
}

function inObstacle(p: Vec2, o: ObstacleSpec, margin: number): boolean {
  return Math.abs(p.x - o.x) <= o.width / 2 + margin && Math.abs(p.z - o.z) <= o.depth / 2 + margin;
}

/** Every box, Pillar and course platform: the solids a body cannot stand inside. */
export const SOLIDS: readonly ObstacleSpec[] = [...OBSTACLES, ...PILLARS, ...COURSE_PLATFORMS];

/** True when `p` lies outside every solid by more than `margin`, flat. */
export function isClearOfSolids(p: Vec2, margin: number): boolean {
  return !SOLIDS.some((o) => inObstacle(p, o, margin));
}

/** Outside the Test Course corner and clear of every box, Pillar (spec 006) and platform by `radius` plus a margin. */
export function isOpenGround(p: Vec2, radius: number = BRUTE.radius, clearance: number = CLEARANCE): boolean {
  return !inArea(p, TEST_COURSE_AREA) && isClearOfSolids(p, radius + clearance);
}

function distance(a: Vec2, b: Vec2): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

/**
 * A random spot on open ground, at least MIN_SPAWN_DISTANCE from `player`, outside the Test Course corner
 * and every obstacle. `random` returns numbers in [0, 1) (Math.random in the game, a seeded one in tests).
 * If no try lands far enough away, the farthest open spot found is used.
 */
/** An Enemy spawns at least this far (flat, metres) from the other Enemy's centre, trying this many times. */
export const SPAWN_CLEARANCE = 4;
const SPAWN_TRIES = 20;

/** A spawn point from `pick` at least SPAWN_CLEARANCE from `other` (the other Enemy); after a few tries, the last one picked. */
export function spawnClearOf(
  pick: (random: () => number, player: Vec2) => Vec2,
  random: () => number,
  player: Vec2,
  other: Vec2 | null,
): Vec2 {
  let spot = pick(random, player);
  for (let i = 0; other && i < SPAWN_TRIES && Math.hypot(spot.x - other.x, spot.z - other.z) < SPAWN_CLEARANCE; i++) {
    spot = pick(random, player);
  }
  return spot;
}

export function randomSpawnPoint(random: () => number, player: Vec2): Vec2 {
  const reach = STAGE_HALF_SIZE - BRUTE.radius - CLEARANCE;
  let farthest: Vec2 | null = null;
  for (let i = 0; i < TRIES; i++) {
    const spot = { x: (random() * 2 - 1) * reach, z: (random() * 2 - 1) * reach };
    if (!isOpenGround(spot)) continue;
    if (distance(spot, player) >= MIN_SPAWN_DISTANCE) return spot;
    if (!farthest || distance(spot, player) > distance(farthest, player)) farthest = spot;
  }
  return farthest ?? { x: player.x > 0 ? -reach : reach, z: player.z > 0 ? -reach : reach };
}

export interface SpawnerState {
  /** End pressed: no new Brute comes until End is pressed again. */
  readonly paused: boolean;
  /** Seconds until the next Brute comes, or null when none is due. */
  readonly respawnIn: number | null;
}

/** A Brute is due as soon as the page loads. */
export function initialSpawner(): SpawnerState {
  return { paused: false, respawnIn: 0 };
}

/** The Brute was defeated or erased (Del): the next one comes after RESPAWN_DELAY. */
export function bruteGone(state: SpawnerState): SpawnerState {
  return { ...state, respawnIn: RESPAWN_DELAY };
}

/** End: pause, or resume. Resuming with no Brute on the Stage brings one at once. */
export function togglePause(state: SpawnerState, brutePresent: boolean): SpawnerState {
  if (!state.paused) return { ...state, paused: true };
  return { paused: false, respawnIn: brutePresent ? state.respawnIn : 0 };
}

/** After Run over the Brute comes back at once at a new spot, unless spawning is paused (the pause stays). */
export function runOverRespawn(state: SpawnerState): SpawnerState {
  return { ...state, respawnIn: 0 };
}

export function tickSpawner(state: SpawnerState, dt: number, brutePresent: boolean): { state: SpawnerState; spawnNow: boolean } {
  if (brutePresent || state.paused || state.respawnIn === null) return { state, spawnNow: false };
  const respawnIn = state.respawnIn - dt;
  if (respawnIn > TIMER_EPSILON) return { state: { ...state, respawnIn }, spawnNow: false };
  return { state: { ...state, respawnIn: null }, spawnNow: true };
}
