/** Spec 007a behaviour 3: Spirit Warrior's higher jump; the Test Character's jump does not change. */
import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, FIXED_DT, JUMP_HEIGHT, STAGE_HALF_SIZE, WALL_HEIGHT } from "../src/sim/config";
import { COURSE_PLATFORMS } from "../src/sim/course";
import { SPIRIT_WARRIOR, TEST_CHARACTER, type CharacterChoice } from "../src/sim/characters";
import type { Simulation } from "../src/sim/simulation";
import { input, makeSim, run } from "./helpers";

const GROUND_Y = BODY_HEIGHT / 2;

async function standingSim(choice?: CharacterChoice): Promise<Simulation> {
  const sim = await makeSim(choice ? { jumpHeight: choice.kit.jumpHeight } : undefined);
  run(sim, 0.2, input());
  return sim;
}

/** Jumps once on the ground (and once more at the top when `doubleJump`); returns the peak feet height. */
function peakFeetHeight(sim: Simulation, doubleJump: boolean): number {
  let peak = sim.state.position.y;
  let usedAirJump = false;
  sim.step(input({ jump: true }), FIXED_DT);
  for (let i = 0; i < Math.round(3 / FIXED_DT); i++) {
    const press = doubleJump && !usedAirJump && !sim.state.grounded && sim.state.velocity.y <= 0;
    if (press) usedAirJump = true;
    sim.step(input({ jump: press }), FIXED_DT);
    peak = Math.max(peak, sim.state.position.y);
  }
  return peak - GROUND_Y;
}

describe("Spirit Warrior's jump (criterion 7)", () => {
  it("peaks at least about 1 m above the Test Character's ground jump", async () => {
    const spirit = peakFeetHeight(await standingSim(SPIRIT_WARRIOR), false);
    const test = peakFeetHeight(await standingSim(TEST_CHARACTER), false);
    expect(test).toBeGreaterThan(JUMP_HEIGHT * 0.9);
    expect(test).toBeLessThan(JUMP_HEIGHT * 1.05);
    expect(spirit).toBeGreaterThan(test + 1);
  });

  it("uses the higher jump for the double jump too, once in the air", async () => {
    const single = peakFeetHeight(await standingSim(SPIRIT_WARRIOR), false);
    const double = peakFeetHeight(await standingSim(SPIRIT_WARRIOR), true);
    expect(double - single).toBeCloseTo(SPIRIT_WARRIOR.kit.jumpHeight, 0);
  });

  it("lands back on the ground", async () => {
    const sim = await standingSim(SPIRIT_WARRIOR);
    peakFeetHeight(sim, true);
    expect(sim.state.grounded).toBe(true);
    expect(sim.state.position.y).toBeCloseTo(GROUND_Y, 1);
  });
});

describe("the Test Character's jump (criterion 8)", () => {
  it("is exactly today's jump: no option and the Test Character's kit give the same peak", async () => {
    const plain = peakFeetHeight(await standingSim(), true);
    const test = peakFeetHeight(await standingSim(TEST_CHARACTER), true);
    expect(test).toBe(plain);
    expect(TEST_CHARACTER.kit.jumpHeight).toBe(JUMP_HEIGHT);
  });
});

describe("the Stage wall stops every jump (reading 12)", () => {
  it("keeps Spirit Warrior inside the Stage when it jumps and dashes from the 13 m finish platform at the wall", async () => {
    const finish = COURSE_PLATFORMS[COURSE_PLATFORMS.length - 1];
    const sim = await makeSim({ start: { x: finish.x, z: finish.z, feetHeight: finish.height }, jumpHeight: SPIRIT_WARRIOR.kit.jumpHeight });
    run(sim, 0.2, input());
    const towardWall = { forward: true, yaw: Math.PI / 2 }; // facing -x, the nearest wall
    let farthest = 0;
    let peakFeet = 0;
    for (let i = 0; i < Math.round(4 / FIXED_DT); i++) {
      const t = i * FIXED_DT;
      const press = { jump: i === 0 || (!sim.state.grounded && sim.state.velocity.y <= 0 && t < 1), dash: i === 30 || i === 45 };
      sim.step(input({ ...towardWall, ...press }), FIXED_DT);
      farthest = Math.max(farthest, Math.abs(sim.state.position.x), Math.abs(sim.state.position.z));
      peakFeet = Math.max(peakFeet, sim.state.position.y - GROUND_Y);
    }
    expect(peakFeet).toBeGreaterThan(WALL_HEIGHT); // it really got above the drawn wall
    expect(farthest).toBeLessThan(STAGE_HALF_SIZE);
  });
});
