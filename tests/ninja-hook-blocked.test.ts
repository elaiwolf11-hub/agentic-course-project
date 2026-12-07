/**
 * Spec 006d item 3 and 006b Reading 12 (verify round 1): right after a lunge, touching the Character, the Ninja
 * showed "grappling" for one step with no travel. Its hook fired along a line the Character's body blocked,
 * and the pull ended at once.
 */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { NinjaBody } from "../src/sim/enemies/ninjaBody";
import { makeSim } from "./helpers";

describe("a hook whose first pull is blocked by a body (006d item 3)", () => {
  it("is not fired: no 'grappling' without travel when the Character stands against it on the hook's line", async () => {
    // The Character touches the Ninja on its +x side; the goal and the Pillar at (35, -5) lie beyond it.
    const sim = await makeSim({ start: { x: 12.85, z: -5 } });
    const body = new NinjaBody(sim, { x: 12, z: -5 });
    const episodes: number[] = [];
    let from: { x: number; y: number; z: number } | null = null;
    for (let i = 0; i < 60; i++) {
      body.step({ x: 48, z: -5 }, sim.state.position, FIXED_DT);
      const grappling = body.motion === "grappling";
      if (grappling && !from) from = body.position;
      if (!grappling && from) {
        const p = body.position;
        episodes.push(Math.hypot(p.x - from.x, p.y - from.y, p.z - from.z));
        from = null;
      }
    }
    // A real pull covers more than one step of it (30 m/s, 0.5 m per step); a blocked one ends after a hop of about 0.2 m.
    expect(episodes.filter((travel) => travel < 0.5)).toEqual([]);
    body.dispose();
  });
});
