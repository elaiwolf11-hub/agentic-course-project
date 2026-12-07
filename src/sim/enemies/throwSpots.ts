/**
 * Spec 006c v1.2 item 1: the Ninja throws only along a clear line to the Character's centre. When that line is
 * blocked (for example by the edge of the Pillar top it stands on), it runs to a spot on open ground 8 to 25 m
 * from the Character from which the line is clear, and throws there.
 */
import { STAGE_HALF_SIZE } from "../config";
import type { Vec3 } from "../attacks";
import type { Vec2 } from "../movement";
import { lineClear, type FreeDistance } from "../sight";
import { flatDistance } from "./ninjaBrain";
import { HAND_HEIGHT } from "./ninjaBody";
import { NINJA, NINJA_TUNING as T } from "./ninjaTuning";
import { isOpenGround } from "./spawn";

/** Spots stay this far inside the edge walls (metres). */
const EDGE_MARGIN = 2;
/** A Ninja standing on the ground has its centre this high (metres). */
const GROUND_CENTRE = NINJA.height / 2;

/**
 * A good spot to throw from at `centre`: the line from its centre to the Character's centre is clear of the Stage,
 * and so is the line from its hand, where the star leaves. Used only for picking a spot; the throw itself needs
 * only the centre line (006c Reading 10), so a picked spot is always one it throws from.
 */
export function hasThrowLine(centre: Vec3, player: Vec3, free: FreeDistance): boolean {
  const hand = { x: centre.x, y: centre.y + HAND_HEIGHT, z: centre.z };
  return lineClear(centre, player, free) && lineClear(hand, player, free);
}

function insideStage(p: Vec2): boolean {
  const reach = STAGE_HALF_SIZE - EDGE_MARGIN;
  return Math.abs(p.x) <= reach && Math.abs(p.z) <= reach;
}

/** Every candidate spot around the Character, 8 to 25 m away, flat. */
function candidates(player: Vec3): Vec2[] {
  return T.throwSpotDistances.flatMap((distance) =>
    Array.from({ length: T.throwSpotDirections }, (_, i) => {
      const angle = (i / T.throwSpotDirections) * Math.PI * 2;
      return { x: player.x + Math.cos(angle) * distance, z: player.z + Math.sin(angle) * distance };
    }),
  );
}

/**
 * The spot nearest `self` (flat) on open ground, 8 to 25 m from the Character, with a clear throw line; or null.
 * Spots within throwSpotArrive of one in `skip` (reached, yet its line was blocked) are never picked.
 */
export function findThrowSpot(self: Vec2, player: Vec3, free: FreeDistance, skip: readonly Vec2[] = []): Vec2 | null {
  const skipped = (p: Vec2): boolean => skip.some((q) => flatDistance(p, q) <= T.throwSpotArrive);
  const usable = candidates(player)
    .filter((p) => insideStage(p) && !skipped(p) && isOpenGround(p, NINJA.radius, T.throwSpotClearance))
    .sort((a, b) => flatDistance(a, self) - flatDistance(b, self));
  return usable.find((p) => hasThrowLine({ x: p.x, y: GROUND_CENTRE, z: p.z }, player, free)) ?? null;
}
