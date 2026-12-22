import { describe, expect, it } from "vitest";
import { characterMove, landingPose, moveDebugLine, nextMoveClock, MOVE_SHOW_SECONDS, NO_MOVE_CLOCK, type MoveEvents } from "../src/sim/characterMove";
import { getMoveStats, STRIKES } from "../src/sim/spiritConfig";

const STEP = 1 / 60;
const NOTHING: MoveEvents = {};
const GROUND = { pinned: false, flying: false };

/** Runs the clock for `steps` game steps with no new events. */
function idle(clock = NO_MOVE_CLOCK, steps = 1) {
  let c = clock;
  for (let i = 0; i < steps; i += 1) c = nextMoveClock(c, NOTHING, STEP);
  return c;
}

describe("spec 008a behaviour 2: the game reports Spirit Warrior's move and its progress", () => {
  it("reads none while standing or walking", () => {
    expect(characterMove(NO_MOVE_CLOCK, GROUND)).toEqual({ name: "none", progress: null });
  });

  it("a strike of the combo shows by its name, over the push and the punch (spec 015a reading 16)", () => {
    const wave = nextMoveClock(NO_MOVE_CLOCK, { wave: true }, STEP);
    const elbow = { name: "elbow", progress: 0.4, landed: true, stepping: false } as const;
    expect(characterMove(wave, GROUND, elbow)).toEqual({ name: "elbow", progress: 0.4 });
    expect(characterMove(wave, { pinned: false, flying: true }, elbow).name).toBe("superman");
    expect(characterMove(wave, { pinned: true, flying: false }, elbow).name).toBe("pinned");
  });

  it("a strike that landed leaves no punch behind once the combo has broken off (spec 015a criterion 10)", () => {
    const landed = nextMoveClock(NO_MOVE_CLOCK, { punched: true, blow: 3 }, STEP);
    expect(characterMove(landed, GROUND).name).toBe("none");
  });

  it("a plain figure shows each strike as it lands: left, left, right, push (spec 015a reading 15)", () => {
    const { lands, guard } = getMoveStats("elbow");
    expect(landingPose({ name: "elbow", progress: (lands - 0.02) / guard })).toBeNull();
    expect(landingPose({ name: "elbow", progress: (lands + 0.02) / guard })).toBe("punch-right");
    expect(landingPose({ name: "elbow", progress: (lands + MOVE_SHOW_SECONDS + 0.02) / guard })).toBeNull();
    const poses = STRIKES.map((name) => landingPose({ name, progress: (getMoveStats(name).lands + 0.02) / getMoveStats(name).guard }));
    expect(poses).toEqual(["punch-left", "punch-left", "punch-right", "push"]);
  });

  it("a punch's progress starts at 0, rises, and the move ends after 0.15 s", () => {
    let clock = nextMoveClock(NO_MOVE_CLOCK, { punched: true }, STEP);
    expect(characterMove(clock, GROUND).progress).toBe(0);
    let last = 0;
    const steps = Math.round(MOVE_SHOW_SECONDS / STEP);
    for (let i = 1; i < steps; i += 1) {
      clock = idle(clock);
      const move = characterMove(clock, GROUND);
      expect(move.name).toBe("punch-right");
      expect(move.progress).toBeGreaterThan(last);
      last = move.progress ?? 0;
    }
    expect(characterMove(idle(clock), GROUND).name).toBe("none");
  });

  it("the knock-away and the wave show the push; a ki blast keeps the last punch's arm (007b)", () => {
    expect(characterMove(nextMoveClock(NO_MOVE_CLOCK, { knockAway: true }, STEP), GROUND).name).toBe("push");
    expect(characterMove(nextMoveClock(NO_MOVE_CLOCK, { wave: true }, STEP), GROUND).name).toBe("push");
    const afterLeft = idle(nextMoveClock(NO_MOVE_CLOCK, { punched: true, blow: 2 }, STEP), 20);
    expect(characterMove(nextMoveClock(afterLeft, { kiBlastFired: true }, STEP), GROUND).name).toBe("punch-left");
  });

  it("overlaps keep today's order: pinned, then superman, then push, then the punch", () => {
    const both = nextMoveClock(NO_MOVE_CLOCK, { punched: true, knockAway: true }, STEP);
    expect(characterMove(both, GROUND).name).toBe("push");
    expect(characterMove(both, { pinned: false, flying: true })).toEqual({ name: "superman", progress: null });
    expect(characterMove(both, { pinned: true, flying: true })).toEqual({ name: "pinned", progress: null });
  });

  it("the F3 line shows the percentage only for a timed move", () => {
    expect(moveDebugLine({ name: "punch-right", progress: 0.4 })).toBe("move: punch-right 40%");
    expect(moveDebugLine({ name: "superman", progress: null })).toBe("move: superman");
    expect(moveDebugLine({ name: "none", progress: null })).toBe("move: none");
  });
});
