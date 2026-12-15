/** Spec 008d criterion 17: the flip of a double jump. It belongs to the drawing; the game's own body does not turn. */
import { MathUtils } from "three";

/** Change how the flip looks here; nothing else repeats these numbers. */
const FLIP = {
  /** Seconds of a whole flip. */
  seconds: 0.55,
  /** Seconds it takes at most to get upright when something ends it early. */
  endSeconds: 0.12,
  /** The shares of the turn at which he is all rolled up, and at which he starts to open. */
  rolledAt: 0.25,
  opensAt: 0.7,
} as const;
const FULL_TURN = 2 * Math.PI;

export class Flip {
  /** The share of the turn that is done, 0 to 1, or null when he does not flip. */
  private done: number | null = null;

  start(): void {
    this.done = 0;
  }

  /** `endNow`: he has to be upright, so he finishes the turn, or turns back, whichever is shorter. */
  advance(dt: number, endNow: boolean): void {
    if (this.done === null) return;
    const turnsBack = endNow && this.done < 0.5;
    const pace = endNow ? 1 / (2 * FLIP.endSeconds) : 1 / FLIP.seconds;
    const next = this.done + (turnsBack ? -pace : pace) * dt;
    const isOver = turnsBack ? next <= 0 : next >= 1;
    this.done = isOver ? null : next;
  }

  /** Radians turned. */
  get angle(): number {
    return FULL_TURN * MathUtils.smoothstep(this.done ?? 0, 0, 1);
  }

  /** How far he is rolled up, 0 to 1. */
  get tuck(): number {
    const done = this.done ?? 0;
    return MathUtils.smoothstep(done, 0, FLIP.rolledAt) * (1 - MathUtils.smoothstep(done, FLIP.opensAt, 1));
  }
}
