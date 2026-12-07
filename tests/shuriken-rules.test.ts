/** Spec 006c item 2 and criterion 5: the shuriken rules as plain logic, without a browser. */
import { describe, expect, it } from "vitest";
import type { ObstacleDistance, Target, Vec3 } from "../src/sim/attacks";
import { FIXED_DT } from "../src/sim/config";
import { NinjaBody } from "../src/sim/enemies/ninjaBody";
import { NINJA_TUNING as T } from "../src/sim/enemies/ninjaTuning";
import { stepShuriken, throwShuriken, type ShurikenState } from "../src/sim/enemies/shuriken";
import { makeSim } from "./helpers";

/** Nothing of the Stage anywhere: every line is free to its end. */
const OPEN: ObstacleDistance = (_from, _direction, max) => max;
const CHARACTER = (position: Vec3): Target => ({ id: 0, position, radius: 0.4, halfHeight: 0.9 });
const FAR_AWAY = CHARACTER({ x: 500, y: 0.9, z: 500 });

/** Flies the star until it stops; returns every position it had, and whether it touched the Character. */
function fly(start: ShurikenState, character: (step: number) => Target, obstacle: ObstacleDistance = OPEN): { path: Vec3[]; hit: boolean; last: ShurikenState } {
  const path: Vec3[] = [start.position];
  let s: ShurikenState | null = start;
  let last = start;
  for (let i = 0; s; i++) {
    const out = stepShuriken(s, FIXED_DT, character(i), obstacle);
    if (out.hitCharacter) return { path, hit: true, last };
    s = out.shuriken;
    if (s) {
      path.push(s.position);
      last = s;
    }
  }
  return { path, hit: false, last };
}

describe("shuriken rules (006c item 2, criterion 5)", () => {
  it("flies straight at where the Character's centre was at the throw", () => {
    const start = throwShuriken(1, { x: 0, y: 1.3, z: -20 }, { x: 3, y: 0.9, z: 0 })!;
    const { path } = fly(start, () => FAR_AWAY);
    const d = start.direction;
    for (const p of path) {
      const along = (p.x - start.position.x) * d.x + (p.y - start.position.y) * d.y + (p.z - start.position.z) * d.z;
      const off = Math.hypot(p.x - (start.position.x + d.x * along), p.y - (start.position.y + d.y * along), p.z - (start.position.z + d.z * along));
      expect(off).toBeLessThan(1e-9);
    }
  });

  it("does not steer: a Character that runs sideways after the throw is missed", () => {
    const start = throwShuriken(1, { x: 0, y: 1.3, z: -20 }, { x: 0, y: 0.9, z: 0 })!;
    // From the step after the throw the Character runs sideways at 7 m/s.
    const { hit, last } = fly(start, (i) => CHARACTER({ x: 7 * FIXED_DT * (i + 1), y: 0.9, z: 0 }));
    expect(hit).toBe(false);
    expect(last.direction).toEqual(start.direction);
  });

  it("stops at the Character when it touches it", () => {
    const start = throwShuriken(1, { x: 0, y: 1.3, z: -20 }, { x: 0, y: 0.9, z: 0 })!;
    const { hit, path } = fly(start, () => CHARACTER({ x: 0, y: 0.9, z: 0 }));
    expect(hit).toBe(true);
    // It never passes the Character's front.
    expect(Math.max(...path.map((p) => p.z))).toBeLessThan(0);
  });

  it("stops after about 40 m when it meets nothing", () => {
    const start = throwShuriken(1, { x: 0, y: 1.3, z: 0 }, { x: 1, y: 1.3, z: 0 })!;
    const { path } = fly(start, () => FAR_AWAY);
    const flown = path[path.length - 1].x - start.position.x;
    expect(flown).toBeGreaterThan(T.shurikenRange - T.shurikenSpeed * FIXED_DT - 0.01);
    expect(flown).toBeLessThanOrEqual(T.shurikenRange);
  });

  it("passes through Enemies: a Ninja's body on its line does not stop it", async () => {
    const sim = await makeSim({ start: { x: 40, z: 40 } });
    const obstacle: ObstacleDistance = (f, d, m) => sim.freeDistance(f, d, m);
    const from = { x: -30, y: 1, z: -40 };
    const at = { x: 10, y: 1, z: -40 };
    // The Stage leaves this line open (so only the Enemy could stop the star).
    expect(obstacle(from, { x: 1, y: 0, z: 0 }, T.shurikenRange)).toBe(T.shurikenRange);
    const enemy = new NinjaBody(sim, { x: -20, z: -40 });
    const { hit, path } = fly(throwShuriken(1, from, at)!, () => FAR_AWAY, obstacle);
    expect(hit).toBe(false);
    expect(path[path.length - 1].x - from.x).toBeGreaterThan(T.shurikenRange - 1);
    enemy.dispose();
  });
});
