/** Spec 003: the course timer and best time at the top of the screen. */
import { formatBestTime, formatTime } from "../sim/bestTime";
import type { CourseTimerState } from "../sim/courseTimer";

export class CourseHud {
  private shownTime = "";
  private shownBest = "";

  constructor(
    private readonly timerElement: HTMLElement,
    private readonly bestElement: HTMLElement,
  ) {}

  /** Writes the texts only when they change, so the page is not touched every frame. */
  render(timer: CourseTimerState): void {
    const time = formatTime(timer.elapsed);
    const best = formatBestTime(timer.best);
    if (time !== this.shownTime) {
      this.timerElement.textContent = time;
      this.shownTime = time;
    }
    if (best !== this.shownBest) {
      this.bestElement.textContent = best;
      this.shownBest = best;
    }
  }
}
