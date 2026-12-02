/** Spec 003: the Test Course timer rules, as plain logic with no browser or physics. */

/** The three Pressure Plates of the Test Course. */
export type PlateKind = "start" | "finish" | "resetRecord";

/** idle: never started; running: counting; finished: stopped on the finish plate, time kept on screen. */
export type TimerPhase = "idle" | "running" | "finished";

export interface CourseTimerState {
  readonly phase: TimerPhase;
  /** Seconds of game time since the Character last stepped onto the start plate. */
  readonly elapsed: number;
  /** Fastest finished run in seconds, or null when there is none. */
  readonly best: number | null;
}

export function initialCourseTimer(best: number | null): CourseTimerState {
  return { phase: "idle", elapsed: 0, best };
}

/** The plate the Character just stepped onto, or null. Standing on the same plate counts only once. */
export function enteredPlate(previous: PlateKind | null, current: PlateKind | null): PlateKind | null {
  return current !== null && current !== previous ? current : null;
}

function finishRun(state: CourseTimerState): CourseTimerState {
  if (state.phase !== "running") return state;
  const best = state.best === null || state.elapsed < state.best ? state.elapsed : state.best;
  return { phase: "finished", elapsed: state.elapsed, best };
}

/**
 * Advances the timer by one simulation step of `dt` seconds. `entered` is the plate the Character
 * stepped onto during this step (see enteredPlate), or null.
 */
export function stepCourseTimer(state: CourseTimerState, entered: PlateKind | null, dt: number): CourseTimerState {
  const counted = state.phase === "running" ? { ...state, elapsed: state.elapsed + dt } : state;
  switch (entered) {
    case "start":
      return { phase: "running", elapsed: 0, best: counted.best };
    case "finish":
      return finishRun(counted);
    case "resetRecord":
      return { ...counted, best: null };
    default:
      return counted;
  }
}
