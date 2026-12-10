/** Spec 007c v3 criterion 9 in the fight: a ki blast aimed at the ground reports a burst where it lands. */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { Combat, NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { randomSpawnPoint } from "../src/sim/enemies/spawn";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { NO_INPUT } from "../src/sim/input";
import { makeSim } from "./helpers";

/** The camera looks along +z and down, at the ground a few metres ahead of Spirit Warrior. */
const AIM_AT_GROUND = { origin: { x: 0, y: 2.5, z: -4 }, direction: { x: 0, y: -1 / Math.hypot(1, 3), z: 3 / Math.hypot(1, 3) } };

async function spiritFight() {
  const sim = await makeSim({ jumpHeight: SPIRIT_WARRIOR.kit.jumpHeight, runSpeed: SPIRIT_WARRIOR.kit.runSpeed });
  let first = true;
  const combat = new Combat(sim, {
    random: () => 0.5,
    moves: "combo-knock",
    pickSpawn: (r, player) => {
      if (!first) return randomSpawnPoint(r, player);
      first = false;
      return { x: 30, z: -30 };
    },
  });
  const act = (action: Partial<CombatInput> = {}): CombatEvents => {
    sim.step(NO_INPUT, FIXED_DT);
    return combat.step({ ...NO_ACTION, aim: AIM_AT_GROUND, ...action }, FIXED_DT);
  };
  act();
  combat.holdEnemy("brute", true);
  return { act };
}

describe("ki blast burst in the fight", () => {
  it("a ki blast aimed at the ground bursts on the ground ahead", async () => {
    const { act } = await spiritFight();
    act({ kiBlast: true });
    let burst: CombatEvents["kiBlastBurstAt"];
    for (let i = 0; i < 60 && !burst; i++) burst = act().kiBlastBurstAt;
    expect(burst).toBeDefined();
    expect(burst?.y ?? 99).toBeCloseTo(0, 1);
    expect(burst?.z ?? 0).toBeGreaterThan(1);
  });
});
