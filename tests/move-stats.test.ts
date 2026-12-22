import { describe, expect, it } from "vitest";
import { getMoveStats, getSpiritStats, MOVE_IDS, type MoveId } from "../src/sim/spiritConfig";

/**
 * Spec 011 criterion 6: every one of Spirit Warrior's numbers keeps its value (spec 007a to 007d, all Tuning), in a
 * read-only stats record per move, or in his own record for the numbers that belong to no move (reading 8).
 * Spec 015a: the numbers of the 5-blow chain are replaced by those of the four strikes and their combo.
 */
const MOVES: Record<MoveId, Record<string, number>> = {
  combo: { pause: 0.5, stunTime: 0.9 },
  swing: { lands: 0.275, next: 0.332, guard: 0.446, stepFrom: 0.214, stepTo: 0.25, damage: 14 },
  liver: { lands: 0.125, next: 0.2, guard: 0.375, stepFrom: 0.07, stepTo: 0.09, damage: 14 },
  elbow: { lands: 0.3125, next: 0.3875, guard: 0.8125, stepFrom: 0.0625, stepTo: 0.1, damage: 14 },
  kick: { lands: 0.2625, next: 0.5625, guard: 0.6625, stepFrom: 0.0625, stepTo: 0.1, damage: 24, distance: 12 },
  knockAway: { damage: 12, cooldown: 1, distance: 6 },
  finisher: { damage: 20, distance: 12 },
  kiBlast: { cost: 0, damage: 6, speed: 30, cooldown: 0.35, range: 40, radius: 0.25 },
  wave: { cost: 33, damage: 40, range: 60, cooldown: 0.6, radius: 0.4, showTime: 0.4 },
  feetBeam: {
    startSpeed: 10,
    topSpeed: 30,
    rampTime: 1.5,
    drain: 25,
    startKi: 1,
    minLiftDegrees: 15,
    length: 8,
    radius: 0.4,
    damage: 4,
    hitInterval: 0.2,
  },
  bodyHit: { damage: 25, distance: 14, referenceSpeed: 20, upThrow: 12, stun: 0.5, reach: 0.3 },
};

const SPIRIT = {
  runMultiplier: 1.4,
  jumpHeight: 4,
  kiMax: 100,
  kiChargeRate: 35,
  kiPerMeleeHit: 5,
  kiPassiveRate: 2,
  kiStillSpeed: 0.3,
  clashFlashRadius: 0.8,
  clashFlashShowTime: 0.25,
  kiBurstRadius: 1,
  kiBurstShowTime: 0.3,
};

describe("spec 011: each move reads its numbers from its own stats", () => {
  it("knows the moves the player knows", () => {
    expect([...MOVE_IDS].sort()).toEqual(Object.keys(MOVES).sort());
  });

  it("keeps every number of every move exactly as it was", () => {
    for (const id of MOVE_IDS) expect({ ...getMoveStats(id) }, id).toEqual(MOVES[id]);
  });

  it("keeps Spirit Warrior's own numbers exactly as they were", () => {
    expect({ ...getSpiritStats() }).toEqual(SPIRIT);
  });

  it("holds all 71 numbers, none twice", () => {
    const count = MOVE_IDS.reduce((sum, id) => sum + Object.keys(getMoveStats(id)).length, 0) + Object.keys(getSpiritStats()).length;
    expect(count).toBe(71);
  });

  it("refuses a change at run time, so a buff can never change the base numbers by accident (reading 7)", () => {
    const blast = getMoveStats("kiBlast");
    expect(() => {
      // @ts-expect-error: the stats are read-only for the type system too.
      blast.damage = 99;
    }).toThrow(TypeError);
    expect(() => {
      // @ts-expect-error: the same for Spirit Warrior's own numbers.
      getSpiritStats().kiMax = 1;
    }).toThrow(TypeError);
    expect(getMoveStats("kiBlast").damage).toBe(6);
  });
});
