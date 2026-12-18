/** Spec 014: a number that chases its goal like a weight on a spring, so what it drives trails, swings past and settles. */
const FULL_TURN = Math.PI * 2;
/** Steps in a second at least, so a slow screen gives the same swing. */
const STEPS_PER_SECOND = 120;

export class Spring {
  private speed = 0;

  constructor(public at = 0) {}

  /** `rate` is how many times a second it would swing; `damping` under 1 swings past the goal. */
  chase(goal: number, rate: number, damping: number, dt: number): void {
    const pull = rate * FULL_TURN;
    const steps = Math.max(1, Math.ceil(dt * STEPS_PER_SECOND));
    const part = dt / steps;
    for (let i = 0; i < steps; i++) {
      this.speed += (pull * pull * (goal - this.at) - 2 * damping * pull * this.speed) * part;
      this.at += this.speed * part;
    }
  }

  /** Still again, at `at`. */
  rest(at = 0): void {
    this.at = at;
    this.speed = 0;
  }
}
