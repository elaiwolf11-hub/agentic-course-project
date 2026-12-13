/**
 * Spec 005 v1.11: a Brute over a Character who stands right below it, against the box it is on. It used to rest on
 * the box's rim (or on the Character's head) forever, or keep hopping there, without striking or leaving.
 */
import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, CHARACTER_RADIUS, FIXED_DT, OBSTACLES } from "../src/sim/config";
import { COURSE_PLATFORMS } from "../src/sim/course";
import { initialBrain, stepBrain, type Perception } from "../src/sim/enemies/brain";
import { BruteActor } from "../src/sim/enemies/bruteActor";
import { BRUTE, BRUTE_TUNING } from "../src/sim/enemies/bruteTuning";
import { NO_INPUT } from "../src/sim/input";
import type { Vec2 } from "../src/sim/movement";
import { makeSim } from "./helpers";

/** Time to walk to the rim, come down, and land a strike. */
const STRIKE_WITHIN = 4;

type Ending = "strike hit" | "left" | "stuck";

/** Plays a Brute on top of a box (feet at `top`) against a Character who stands still on the ground. */
async function chase(character: Vec2, brute: Vec2, top: number, seconds: number): Promise<{ ending: Ending; jumps: number }> {
  const sim = await makeSim();
  sim.place(character.x, character.z, 0);
  const actor = new BruteActor(sim, brute, top);
  let jumps = 0;
  let highest = 0;
  for (let t = 0; t < seconds; t += FIXED_DT) {
    sim.step(NO_INPUT, FIXED_DT);
    const { strikeHit } = actor.step(sim.state, FIXED_DT);
    if (actor.feetHeight > top + 1 && highest <= top + 1) jumps++;
    highest = actor.feetHeight;
    if (strikeHit) return { ending: "strike hit", jumps };
    if (actor.state === "leaving") return { ending: "left", jumps };
  }
  return { ending: "stuck", jumps };
}

describe("a Brute on a box right above the Character (spec 005 v1.11)", () => {
  it.each([
    ["it used to hang on the rim", { x: 1.36, z: -10.59 }],
    ["it used to hop on the rim", { x: -2.1, z: -11.59 }],
  ])("comes down without a jump and strikes (%s)", async (_case, brute) => {
    expect(await chase({ x: -2.1, z: -8.59 }, brute, 3, STRIKE_WITHIN)).toEqual({ ending: "strike hit", jumps: 0 });
  });

  it.each([
    ["the first box", { x: 4.2, z: -14.1 }, { x: 2.4, z: -13.8 }, 3],
    ["a thin Pillar", { x: 8.05, z: 8.15 }, { x: 10, z: 8 }, 10],
    ["the thinnest Pillar (every level way is closed)", { x: 36.7, z: -4.9 }, { x: 34.6, z: -5.4 }, 11],
    ["a platform", { x: -40.8, z: 37.4 }, { x: -44, z: 37 }, 6],
  ])("gets off his head when it is wedged between him and %s", async (_box, character, brute, top) => {
    expect((await chase(character, brute, top, STRIKE_WITHIN)).ending).toBe("strike hit");
  });

  it.each([...OBSTACLES, ...COURSE_PLATFORMS].map((box) => [`${box.x}, ${box.z}`, box] as const))(
    "never stays over him: the box at %s, every side",
    async (_name, box) => {
      const gap = CHARACTER_RADIUS + 0.01;
      const spots = [gap, 0.6, 1.2].flatMap((off) => [
        { x: box.x + box.width / 2 + off, z: box.z + 0.4 },
        { x: box.x - box.width / 2 - off, z: box.z + 0.4 },
        { x: box.x + 0.4, z: box.z + box.depth / 2 + off },
        { x: box.x + 0.4, z: box.z - box.depth / 2 - off },
      ]);
      for (const spot of spots) {
        for (const start of [{ x: box.x, z: box.z }, { x: box.x - box.width * 0.3, z: box.z - box.depth * 0.3 }]) {
          const { ending } = await chase(spot, start, box.height, BRUTE_TUNING.giveUpAfter + STRIKE_WITHIN);
          expect(ending, `Character at ${spot.x}, ${spot.z}, Brute from ${start.x}, ${start.z}`).toBe("strike hit");
        }
      }
    },
    30_000,
  );
});

describe("the Brute's decisions over a Character below it (spec 005 v1.11)", () => {
  const below = (overrides: Partial<Perception> = {}): Perception => ({
    self: { x: 0, y: 2.9 + BRUTE.height / 2, z: 0 },
    grounded: true,
    blocked: false,
    player: { x: 0.05, y: BODY_HEIGHT / 2, z: 0 },
    playerGrounded: true,
    spawnPoint: { x: 0, z: -20 },
    ...overrides,
  });
  const play = (seconds: number, at: (step: number) => Perception) => {
    let brain = initialBrain();
    for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) brain = stepBrain(brain, at(i), FIXED_DT).brain;
    return brain.mode;
  };

  it("on a rim it walks the way off it, not back over him, and does not jump", () => {
    const { intent } = stepBrain(initialBrain(), below({ offRim: { x: 0, z: 1 }, blocked: true }), FIXED_DT);
    expect(intent.move).toEqual({ x: 0, z: 1 });
    expect(intent.jump).toBe(false);
  });

  it("if it cannot get down it gives up after about 4 s, also when it hops meanwhile", () => {
    const hopping = (i: number) => below({ grounded: i % 40 < 5, blocked: i % 40 < 5 });
    for (const at of [() => below(), hopping]) {
      expect(play(BRUTE_TUNING.giveUpAfter - 0.1, at)).toBe("chasing");
      expect(play(BRUTE_TUNING.giveUpAfter + 0.1, at)).toBe("leaving");
    }
  });

  it("walking along a box top toward a Character far below does not count", () => {
    expect(play(BRUTE_TUNING.giveUpAfter + 1, () => below({ player: { x: 4, y: BODY_HEIGHT / 2, z: 0 } }))).toBe("chasing");
  });
});
