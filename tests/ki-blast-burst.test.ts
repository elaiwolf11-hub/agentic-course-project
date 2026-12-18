/** Spec 007c v3 behaviour 4, criterion 9 and reading 12: a ki blast that hits a wall or the ground bursts there. */
import { describe, expect, it } from "vitest";
import type { ObstacleDistance, Target, Vec3 } from "../src/sim/attacks";
import { FIXED_DT } from "../src/sim/config";
import { getMoveStats } from "../src/sim/spiritConfig";
import { launchKiBlast, stepKiBlast, type KiBlastState } from "../src/sim/kiShots";

const KI_BLAST_STATS = getMoveStats("kiBlast");

const NO_OBSTACLE: ObstacleDistance = (_from, _dir, max) => max;
/** A wall across the way at z = -wallZ (flying along -z from z = 0). */
const wallAcross = (wallZ: number): ObstacleDistance => (from, dir, max) => {
  if (dir.z >= 0) return max;
  const d = (from.z + wallZ) / -dir.z;
  return d >= 0 && d < max ? d : max;
};
/** Flat ground at y = 0. */
const ground: ObstacleDistance = (from, dir, max) => {
  if (dir.y >= 0) return max;
  const d = from.y / -dir.y;
  return d >= 0 && d < max ? d : max;
};
const enemy = (z: number, id: number): Target => ({ id, position: { x: 0, y: 1.3, z }, radius: 0.4, halfHeight: 0.9 });
const FROM: Vec3 = { x: 0, y: 1.3, z: 0 };
const AHEAD: Vec3 = { x: 0, y: 0, z: -1 };

/** Flies until the blast is gone; returns where it burst (null if it did not) and any Enemy hit. */
function flyToEnd(direction: Vec3, targets: Target[], obstacle: ObstacleDistance, seconds = 5) {
  let blast: KiBlastState | null = launchKiBlast(1, FROM, direction);
  for (let i = 0; i < Math.round(seconds / FIXED_DT) && blast; i++) {
    const out = stepKiBlast(blast, FIXED_DT, targets, obstacle);
    if (!out.blast) return { burstAt: out.burstAt, hitId: out.hitId };
    blast = out.blast;
  }
  return { burstAt: null, hitId: null };
}

describe("ki blast burst", () => {
  it("bursts where it meets a wall", () => {
    const out = flyToEnd(AHEAD, [], wallAcross(5));
    expect(out.burstAt?.z).toBeCloseTo(-5, 6);
    expect(out.burstAt?.y).toBeCloseTo(1.3, 6);
  });

  it("bursts where it meets the ground", () => {
    const down = { x: 0, y: -Math.SQRT1_2, z: -Math.SQRT1_2 };
    const out = flyToEnd(down, [], ground);
    expect(out.burstAt?.y).toBeCloseTo(0, 6);
    expect(out.burstAt?.z).toBeCloseTo(-1.3, 6);
  });

  it("does not burst when it fades at the end of its range", () => {
    const out = flyToEnd(AHEAD, [], NO_OBSTACLE, KI_BLAST_STATS.range);
    expect(out.burstAt).toBeNull();
  });

  it("does not burst on an Enemy (the hit flash shows that)", () => {
    const out = flyToEnd(AHEAD, [enemy(-10, 3)], NO_OBSTACLE);
    expect(out.hitId).toBe(3);
    expect(out.burstAt).toBeNull();
  });
});
