import { describe, expect, it } from "vitest";
import { COURSE_PLATES, COURSE_PLATFORMS as P } from "../src/sim/course";
import type { ObstacleSpec } from "../src/sim/config";
import { makeSim } from "./helpers";
import { Pilot, type Leg } from "./courseAutopilot";

const START = COURSE_PLATES.find((p) => p.kind === "start")!;
const PLUS_X = { x: 1, z: 0 } as const;
/** The dash gap: P6 to P7, 17 m edge to edge and 4 m up. */
const DASH_FROM = P[5];
const DASH_TO = P[6];
/** The double-jump step: P3 to P4, 4 m up (one jump rises 2.5 m). */
const DOUBLE_FROM = P[2];
const DOUBLE_TO = P[3];
/** No-dash attempts at the dash gap must fall at least this short of landing. */
const NO_DASH_MARGIN = 1.5;

/** A clean run: ground jumps, a double jump (P4), jumps from the edge, and a dash with a double jump (P7). */
const CLEAN_RUN: readonly Leg[] = [
  { target: P[0], from: null, jumpLead: 1.5 },
  { target: P[1], from: P[0], jumpLead: 0.3 },
  { target: P[2], from: P[1], jumpLead: 0.3 },
  { target: P[3], from: P[2], jumpLead: 0.3, airJumpAtVy: 0 },
  { target: P[4], from: P[3], jumpLead: 0.3 },
  { target: P[5], from: P[4], jumpLead: 0.3 },
  { target: P[6], from: P[5], jumpLead: 0.3, airJumpAtVy: -2, dashAfter: 0.5, heading: PLUS_X },
  { target: P[7], from: P[6], jumpLead: 0.3 },
  { target: P[8], from: P[7], jumpLead: 0.3 },
  { target: P[9], from: P[8], jumpLead: 0.3 },
];

async function pilotOnTop(o: ObstacleSpec, offset: { x: number; z: number } = { x: 0, z: 0 }): Promise<Pilot> {
  const pilot = new Pilot(await makeSim({ start: { x: o.x + offset.x, z: o.z + offset.z, feetHeight: o.height } }));
  pilot.idle(0.3);
  return pilot;
}

/** Every jump timing a player could try: jump before or just past the edge, air jump early to late. */
function* attempts(base: Omit<Leg, "jumpLead" | "airJumpAtVy">): Generator<Leg> {
  for (const jumpLead of [0.8, 0.5, 0.3, 0.1, 0, -0.2, -0.4]) {
    yield { ...base, jumpLead };
    for (const airJumpAtVy of [9, 6, 3, 0, -2, -4, -6, -8, -10]) yield { ...base, jumpLead, airJumpAtVy };
  }
}

describe("spec 003: running the Test Course in the simulation", () => {
  it("a scripted run with only 001/002 moves goes from the start plate to the finish and the timer records it (AC2)", async () => {
    const pilot = new Pilot(await makeSim({ start: { x: START.x, z: START.z } }));
    pilot.idle(0.3);
    expect(pilot.progress.timer.phase).toBe("running");
    for (const [i, leg] of CLEAN_RUN.entries()) {
      expect(pilot.fly(leg).landed, `leg to P${i + 1}`).toBe(true);
    }
    const { timer } = pilot.progress;
    expect(timer.phase).toBe("finished");
    expect(timer.best).toBe(timer.elapsed);
    // It started on the first grounded step on the start plate and stopped on the finish plate, so it is a
    // little under the pilot's total game time (settling at the start, idling after the last landing).
    expect(timer.elapsed).toBeLessThanOrEqual(pilot.seconds);
    expect(timer.elapsed).toBeGreaterThan(pilot.seconds - 1);
  });

  it("falling off the course keeps the timer running; the start plate restarts it (AC7)", async () => {
    const pilot = new Pilot(await makeSim({ start: { x: START.x, z: START.z } }));
    pilot.idle(0.3);
    expect(pilot.fly(CLEAN_RUN[0]).landed).toBe(true);
    // Walk off P1 to the ground beside it.
    expect(pilot.walkTo(P[0].x, P[0].z - 4)).toBe(true);
    expect(pilot.feet).toBeLessThan(0.1);
    expect(pilot.progress.timer.phase).toBe("running");
    const before = pilot.progress.timer.elapsed;
    expect(pilot.walkTo(START.x, START.z)).toBe(true);
    expect(pilot.progress.timer.phase).toBe("running");
    expect(pilot.progress.timer.elapsed).toBeLessThan(before);
    expect(pilot.progress.timer.elapsed).toBeLessThan(0.5);
  });

  it("P3 to P4 cannot be reached with one jump, at any timing, but the double jump makes it (AC9)", async () => {
    for (const leg of attempts({ target: DOUBLE_TO, from: DOUBLE_FROM })) {
      if (leg.airJumpAtVy !== undefined) continue;
      const pilot = await pilotOnTop(DOUBLE_FROM);
      expect(pilot.fly(leg).landed, `single jump, lead ${leg.jumpLead}`).toBe(false);
    }
    const pilot = await pilotOnTop(DOUBLE_FROM);
    expect(pilot.fly(CLEAN_RUN[3]).landed).toBe(true);
  });

  it("P6 to P7 cannot be reached without a dash, at any jump timing, and a dash makes it (AC9)", async () => {
    const runUp = { x: -1.5, z: 0 };
    let bestReach = -Infinity;
    for (const leg of attempts({ target: DASH_TO, from: DASH_FROM, heading: PLUS_X })) {
      const pilot = await pilotOnTop(DASH_FROM, runUp);
      const result = pilot.fly(leg);
      expect(result.landed, `no dash, lead ${leg.jumpLead}, air jump at ${leg.airJumpAtVy}`).toBe(false);
      bestReach = Math.max(bestReach, result.bestReach);
    }
    const needed = DASH_TO.x - DASH_TO.width / 2 - (DASH_FROM.x + runUp.x);
    expect(needed - bestReach).toBeGreaterThanOrEqual(NO_DASH_MARGIN);

    let dashWins = 0;
    for (const leg of attempts({ target: DASH_TO, from: DASH_FROM, heading: PLUS_X, dashAfter: 0.3 })) {
      const pilot = await pilotOnTop(DASH_FROM, runUp);
      if (pilot.fly(leg).landed) dashWins++;
    }
    expect(dashWins).toBeGreaterThan(0);
  }, 60_000);
});
