import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import {
  enteredPlate,
  initialCourseTimer,
  stepCourseTimer,
  type CourseTimerState,
  type PlateKind,
} from "../src/sim/courseTimer";
import { formatBestTime, formatTime, parseBestTime } from "../src/sim/bestTime";

/** Steps the timer `seconds` of game time with no plate entered. */
function idle(state: CourseTimerState, seconds: number): CourseTimerState {
  let s = state;
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) s = stepCourseTimer(s, null, FIXED_DT);
  return s;
}

function enter(state: CourseTimerState, plate: PlateKind): CourseTimerState {
  return stepCourseTimer(state, plate, FIXED_DT);
}

describe("spec 003: course timer rules", () => {
  it("starts idle at 0 with the saved best time", () => {
    expect(initialCourseTimer(12.5)).toEqual({ phase: "idle", elapsed: 0, best: 12.5 });
    expect(initialCourseTimer(null).best).toBeNull();
  });

  it("stepping onto the start plate resets to 0 and counts up (AC3)", () => {
    const started = enter(initialCourseTimer(null), "start");
    expect(started.phase).toBe("running");
    expect(started.elapsed).toBe(0);
    expect(idle(started, 1).elapsed).toBeCloseTo(1, 6);
  });

  it("counts game time within 1% over 10 s (AC4)", () => {
    const after = idle(enter(initialCourseTimer(null), "start"), 10);
    expect(Math.abs(after.elapsed - 10) / 10).toBeLessThan(0.01);
  });

  it("the finish plate stops the timer and the time stays (AC5)", () => {
    const finished = enter(idle(enter(initialCourseTimer(null), "start"), 20), "finish");
    expect(finished.phase).toBe("finished");
    const later = idle(finished, 5);
    expect(later.elapsed).toBe(finished.elapsed);
    expect(later.phase).toBe("finished");
  });

  it("the finish plate without a start does nothing (AC6)", () => {
    const state = initialCourseTimer(30);
    expect(enter(state, "finish")).toEqual(state);
  });

  it("entering the finish again after finishing changes nothing", () => {
    const finished = enter(idle(enter(initialCourseTimer(null), "start"), 20), "finish");
    expect(enter(idle(finished, 1), "finish")).toEqual(finished);
  });

  it("no plate (a fall) keeps the timer running; the start plate restarts it (AC7)", () => {
    const running = idle(enter(initialCourseTimer(null), "start"), 8);
    expect(running.phase).toBe("running");
    expect(running.elapsed).toBeCloseTo(8, 6);
    const restarted = enter(running, "start");
    expect(restarted.elapsed).toBe(0);
    expect(restarted.phase).toBe("running");
  });

  it("a faster finish replaces the best time and a slower one does not (AC8)", () => {
    const first = enter(idle(enter(initialCourseTimer(null), "start"), 20), "finish");
    expect(first.best).toBeCloseTo(first.elapsed, 9);
    const slower = enter(idle(enter(first, "start"), 25), "finish");
    expect(slower.best).toBe(first.best);
    const faster = enter(idle(enter(slower, "start"), 15), "finish");
    expect(faster.best).toBe(faster.elapsed);
    expect(faster.best!).toBeLessThan(first.best!);
  });

  it("the Reset Record plate clears the best time and leaves a running timer counting (AC11)", () => {
    const withBest = enter(idle(enter(initialCourseTimer(null), "start"), 20), "finish");
    const running = idle(enter(withBest, "start"), 3);
    const cleared = enter(running, "resetRecord");
    expect(cleared.best).toBeNull();
    expect(cleared.phase).toBe("running");
    expect(cleared.elapsed).toBeGreaterThan(running.elapsed);
    const next = enter(idle(cleared, 30), "finish");
    expect(next.best).toBe(next.elapsed);
  });

  it("Reset Record when idle only clears the best time", () => {
    expect(enter(initialCourseTimer(9), "resetRecord")).toEqual({ phase: "idle", elapsed: 0, best: null });
  });

  it("a plate counts once, on the step the Character steps onto it", () => {
    expect(enteredPlate(null, "start")).toBe("start");
    expect(enteredPlate("start", "start")).toBeNull();
    expect(enteredPlate("start", null)).toBeNull();
    expect(enteredPlate("start", "resetRecord")).toBe("resetRecord");
  });
});

describe("spec 003: best time format and storage parsing", () => {
  it("shows seconds with 2 decimals, and -- when there is no best", () => {
    expect(formatTime(34.271)).toBe("34.27");
    expect(formatTime(0)).toBe("0.00");
    expect(formatBestTime(null)).toBe("--");
    expect(formatBestTime(9.5)).toBe("9.50");
  });

  it("accepts only a finite positive number from storage", () => {
    expect(parseBestTime("12.34")).toBe(12.34);
    for (const bad of [null, "", "abc", "-3", "0", "NaN", "Infinity"]) expect(parseBestTime(bad)).toBeNull();
  });
});
