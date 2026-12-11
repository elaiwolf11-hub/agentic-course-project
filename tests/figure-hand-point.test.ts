import { describe, expect, it } from "vitest";
import { Combat, NO_ACTION } from "../src/sim/combat";
import type { SlashState } from "../src/sim/attacks";
import { FIXED_DT } from "../src/sim/config";
import { STICKMAN_FIGURE, type FigureSpec } from "../src/sim/figureSpec";
import { NO_INPUT } from "../src/sim/input";
import { makeSim } from "./helpers";

const FAR_SPAWN = { x: 0, z: 40 };
/** Behind the start the ground is open; the camera looks along +z. */
const AIM_BEHIND = { origin: { x: 0, y: 2.5, z: -4 }, direction: { x: 0, y: 0, z: 1 } };

/** Where the slash left from: its position walked back along its flight. */
function launchHeight(slash: SlashState): number {
  return slash.position.y - slash.direction.y * slash.traveled;
}

async function slashFrom(figure?: FigureSpec): Promise<{ centreY: number; launchY: number }> {
  const sim = await makeSim();
  const combat = new Combat(sim, { pickSpawn: () => FAR_SPAWN, figure });
  const actions = { ...NO_ACTION, slash: true, aim: AIM_BEHIND };
  sim.step(combat.beforeStep(NO_INPUT, actions), FIXED_DT);
  const centreY = sim.state.position.y;
  const events = combat.step(actions, FIXED_DT);
  expect(events.slashLaunched).toBe(true);
  return { centreY, launchY: launchHeight(combat.slashes[0]) };
}

describe("spec 008a behaviour 3: launches leave from the figure's hand point", () => {
  it("the stickman's hand point is 0.4 m above the body's centre, as in 007d", async () => {
    expect(STICKMAN_FIGURE.handHeight).toBe(0.4);
    const { centreY, launchY } = await slashFrom();
    expect(launchY - centreY).toBeCloseTo(0.4, 5);
  });

  it("a figure with a higher hand point launches from higher up", async () => {
    const { centreY, launchY } = await slashFrom({ ...STICKMAN_FIGURE, handHeight: 1 });
    expect(launchY - centreY).toBeCloseTo(1, 5);
  });
});
