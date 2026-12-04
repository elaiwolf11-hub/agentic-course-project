/**
 * Spec 006 item 9: hiding spots. A hiding spot is a spot on open ground whose head-height point is in shadow
 * (so the game never counts a Ninja there as seen), at least about 10 m from the Character; the Ninja takes the
 * one nearest the Character. The Stage never changes, so the shadowed spots are found once and kept.
 */
import { BODY_HEIGHT, STAGE_HALF_SIZE } from "../config";
import type { Vec2 } from "../movement";
import { inShadow, type FreeDistance } from "../sight";
import { flatDistance } from "./ninjaBrain";
import { NINJA, NINJA_TUNING } from "./ninjaTuning";
import { isOpenGround } from "./spawn";

/**
 * Spacing of the spots tried, in metres. Fine enough to find the narrow Pillar shadows (about 2 m across):
 * a 2 m grid missed most of them (verify round 1, C2).
 */
const GRID_STEP = 0.5;
/** Spots stay this far inside the edge walls (metres). */
const EDGE_MARGIN = 1.5;
/** The head-height point checked for shadow sits this far below the top of the head (metres). */
const HEAD_CHECK_DROP = 0.05;
/**
 * How far from a spot the Ninja may stop (metres); the shadow must cover that much around it. A little more
 * than the body's arrive distance (0.08 m in ninjaBody). Small, because the shadow beside a 3 m box is only
 * about 0.6 m wide at head height (verify round 2, C2).
 */
export const ARRIVE_SLACK = 0.1;
/**
 * Room kept between a spot and a box, Pillar or platform beyond the Ninja's own radius (metres). Only enough for
 * its body to stand there: the Brute's roomy spawn clearance (1 m) ruled out every shadow beside a box.
 */
const HIDE_CLEARANCE = 0.05;
const AROUND: readonly (readonly [number, number])[] = [[ARRIVE_SLACK, 0], [-ARRIVE_SLACK, 0], [0, ARRIVE_SLACK], [0, -ARRIVE_SLACK]];

/** Every spot on open ground (Ninja-sized) whose head-height point is in shadow. */
export function shadowSpots(free: FreeDistance): Vec2[] {
  const reach = STAGE_HALF_SIZE - EDGE_MARGIN;
  const spots: Vec2[] = [];
  for (let x = -reach; x <= reach; x += GRID_STEP) {
    for (let z = -reach; z <= reach; z += GRID_STEP) {
      const spot = { x, z };
      if (!isOpenGround(spot, NINJA.radius, HIDE_CLEARANCE)) continue;
      const y = BODY_HEIGHT - HEAD_CHECK_DROP;
      if (!inShadow({ x, y, z }, free)) continue;
      // Also in shadow a little around it: the Ninja stops near the spot, not exactly on it.
      if (AROUND.every(([dx, dz]) => inShadow({ x: x + dx, y, z: z + dz }, free))) spots.push(spot);
    }
  }
  return spots;
}

/** The hiding spot nearest `player` that is at least NINJA_TUNING.hideMinDistance away, or null. */
export function nearestHideSpot(spots: readonly Vec2[], player: Vec2): Vec2 | null {
  let best: Vec2 | null = null;
  let bestDistance = Infinity;
  for (const spot of spots) {
    const d = flatDistance(spot, player);
    if (d >= NINJA_TUNING.hideMinDistance && d < bestDistance) {
      best = spot;
      bestDistance = d;
    }
  }
  return best;
}

/**
 * A finder for the brain. The spots are in shadow, so a Ninja standing there is never seen by the game:
 * "not seen when chosen" (item 9) always holds for them.
 */
export function createHideSpotFinder(free: FreeDistance): (player: Vec2) => Vec2 | null {
  // Built now (at setup), not on the first hide: tens of thousands of sun rays would stall a frame mid-fight.
  const spots = shadowSpots(free);
  return (player) => nearestHideSpot(spots, player);
}
