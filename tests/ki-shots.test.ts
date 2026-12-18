/** Spec 007b (DRAFT) behaviours 2 and 3 as plain logic: the ki blast's flight and the energy wave's beam. */
import { describe, expect, it } from "vitest";
import type { ObstacleDistance, Target, Vec3 } from "../src/sim/attacks";
import { FIXED_DT } from "../src/sim/config";
import { getMoveStats } from "../src/sim/spiritConfig";
import { fireWave, launchKiBlast, stepKiBlast, type KiBlastState } from "../src/sim/kiShots";

const KI_BLAST_STATS = getMoveStats("kiBlast");
const WAVE_STATS = getMoveStats("wave");

const NO_OBSTACLE: ObstacleDistance = (_from, _dir, max) => max;
/** A wall across the way at z = -wallZ (flying along -z from z = 0). */
const wallAt = (wallZ: number): ObstacleDistance => (from, dir, max) => {
  if (dir.z >= 0) return max;
  const d = (from.z + wallZ) / -dir.z;
  return d >= 0 && d < max ? d : max;
};
const enemy = (z: number, id: number): Target => ({ id, position: { x: 0, y: 1.3, z }, radius: 0.4, halfHeight: 0.9 });
const FROM: Vec3 = { x: 0, y: 1.3, z: 0 };
const AHEAD: Vec3 = { x: 0, y: 0, z: -1 };

/** Flies until the blast is gone or `seconds` pass; returns the last state and the hit, if any. */
function fly(targets: Target[], obstacle: ObstacleDistance, seconds = 3) {
  let blast: KiBlastState | null = launchKiBlast(1, FROM, AHEAD);
  let last = blast;
  for (let i = 0; i < Math.round(seconds / FIXED_DT) && blast; i++) {
    const out = stepKiBlast(blast, FIXED_DT, targets, obstacle);
    if (out.hitId !== null) return { last, hitId: out.hitId, gone: true };
    last = blast;
    blast = out.blast;
  }
  return { last, hitId: null, gone: blast === null };
}

describe("ki blast flight (spec 007b behaviour 2)", () => {
  it("flies straight along the aim at its speed", () => {
    const out = stepKiBlast(launchKiBlast(7, FROM, AHEAD), 0.1, [], NO_OBSTACLE);
    expect(out.blast?.id).toBe(7);
    expect(out.blast?.position.z).toBeCloseTo(-KI_BLAST_STATS.speed * 0.1, 6);
  });

  it("hits the first Enemy in its path, not the one behind", () => {
    expect(fly([enemy(-20, 2), enemy(-10, 3)], NO_OBSTACLE).hitId).toBe(3);
  });

  it("is stopped by a wall before an Enemy behind it", () => {
    const out = fly([enemy(-10, 3)], wallAt(5));
    expect(out.hitId).toBeNull();
    expect(out.gone).toBe(true);
    expect(out.last?.position.z ?? 0).toBeGreaterThanOrEqual(-5 - 1e-9);
  });

  it("fades after its range", () => {
    const out = fly([enemy(-(KI_BLAST_STATS.range + 5), 2)], NO_OBSTACLE, 5);
    expect(out.hitId).toBeNull();
    expect(out.gone).toBe(true);
  });
});

describe("energy wave beam (spec 007b behaviour 3)", () => {
  it("hits the first Enemy along the aim at once", () => {
    const out = fireWave(FROM, AHEAD, [enemy(-30, 2), enemy(-12, 3)], NO_OBSTACLE);
    expect(out.hitId).toBe(3);
    expect(out.end.z).toBeGreaterThan(-12);
    expect(out.end.z).toBeLessThan(-11);
  });

  it("is stopped by a wall before the Enemy", () => {
    const out = fireWave(FROM, AHEAD, [enemy(-12, 3)], wallAt(6));
    expect(out.hitId).toBeNull();
    expect(out.end.z).toBeCloseTo(-6, 6);
  });

  it("reaches its full range when nothing is in the way", () => {
    const out = fireWave(FROM, AHEAD, [enemy(-(WAVE_STATS.range + 10), 2)], NO_OBSTACLE);
    expect(out.hitId).toBeNull();
    expect(out.end.z).toBeCloseTo(-WAVE_STATS.range, 6);
  });
});
