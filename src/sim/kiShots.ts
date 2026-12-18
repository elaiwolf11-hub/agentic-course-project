/**
 * Spec 007b (DRAFT) behaviours 2 and 3: the ki blast (a ball that flies) and the energy wave (a beam that hits
 * at once), as plain logic. Both stop at the first Enemy or obstacle along their line (reading 4).
 */
import { flyStraight, rayHitsTarget, type Flight, type ObstacleDistance, type StraightShot, type Target, type Vec3 } from "./attacks";
import { getMoveStats } from "./spiritConfig";

const KI_BLAST_STATS = getMoveStats("kiBlast");
const WAVE_STATS = getMoveStats("wave");

/** A ki blast in flight; `id` lets the screen keep one mesh per ball. */
export interface KiBlastState extends StraightShot {
  readonly id: number;
}

const KI_BLAST_FLIGHT: Flight = { speed: KI_BLAST_STATS.speed, range: KI_BLAST_STATS.range, radius: KI_BLAST_STATS.radius };

export function launchKiBlast(id: number, position: Vec3, direction: Vec3): KiBlastState {
  return { id, position, direction, traveled: 0 };
}

/**
 * Flies the ball for `dt` seconds; `blast` is null once it hit something or faded. `burstAt` is where it met a wall
 * or the ground (spec 007c v3 reading 12), null when it hit an Enemy or faded at the end of its range.
 */
export function stepKiBlast(
  blast: KiBlastState,
  dt: number,
  targets: readonly Target[],
  obstacleDistance: ObstacleDistance,
): { blast: KiBlastState | null; hitId: number | null; hitAt: Vec3 | null; burstAt: Vec3 | null } {
  const { shot, hitId, hitAt, wallAt } = flyStraight(blast, KI_BLAST_FLIGHT, dt, targets, obstacleDistance);
  return { blast: shot, hitId, hitAt, burstAt: wallAt ?? null };
}

/** The beam from `origin` along `direction` (unit): the first Enemy it meets before an obstacle, and where it ends. */
export function fireWave(
  origin: Vec3,
  direction: Vec3,
  targets: readonly Target[],
  obstacleDistance: ObstacleDistance,
): { hitId: number | null; end: Vec3 } {
  let nearest = obstacleDistance(origin, direction, WAVE_STATS.range);
  let hitId: number | null = null;
  for (const target of targets) {
    const t = rayHitsTarget(origin, direction, WAVE_STATS.range, target, WAVE_STATS.radius);
    if (t !== null && t <= nearest) {
      nearest = t;
      hitId = target.id;
    }
  }
  const end = { x: origin.x + direction.x * nearest, y: origin.y + direction.y * nearest, z: origin.z + direction.z * nearest };
  return { hitId, end };
}
