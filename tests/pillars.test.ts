import { describe, expect, it } from "vitest";
import { PILLARS } from "../src/sim/config";

// Spec 006a item 3, criterion 3 and Numbers: four Pillars, each with its own footprint and height.
describe("Pillars (spec 006a)", () => {
  it("stand where the spec puts them, with the sizes in its Numbers table", () => {
    const sizes = PILLARS.map(({ x, z, width, depth, height }) => ({ x, z, width, depth, height }));
    expect(sizes).toEqual([
      { x: 10, z: 8, width: 1.5, depth: 1.5, height: 10 },
      { x: -12, z: -25, width: 3, depth: 3, height: 7 },
      { x: 35, z: -5, width: 1, depth: 1, height: 11 },
      { x: 10, z: 38, width: 4, depth: 2, height: 6 },
    ]);
  });

  it("are all different from each other, so no two shadows have the same shape", () => {
    const keys = new Set(PILLARS.map((p) => `${p.width}x${p.depth}x${p.height}`));
    expect(keys.size).toBe(PILLARS.length);
  });

  it("are all low enough for the Ninja's wall-run (spec 006d: about 12 m)", () => {
    for (const p of PILLARS) expect(p.height).toBeLessThanOrEqual(12);
  });
});
