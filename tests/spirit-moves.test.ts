/** Spec 015a as plain logic: the four-hit combo, and the right click that throws its kick at once. */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { getMoveStats, STRIKES } from "../src/sim/spiritConfig";
import { endCombo, initialSpiritMoves, shownStrike, stepSpiritMoves, type SpiritMovesState, type SpiritStrike } from "../src/sim/spiritMoves";

const COMBO_STATS = getMoveStats("combo");
const [SWING, LIVER, ELBOW] = STRIKES.map((name) => getMoveStats(name));
const KICK = getMoveStats("kick");

interface Clicks {
  readonly left?: boolean;
  readonly right?: boolean;
  readonly canAct?: boolean;
}

/** One fixed step with these clicks; returns the new state and what landed. */
function step(state: SpiritMovesState, clicks: Clicks = {}): { state: SpiritMovesState; strikes: readonly SpiritStrike[] } {
  return stepSpiritMoves(state, { left: clicks.left ?? false, right: clicks.right ?? false, canAct: clicks.canAct ?? true }, FIXED_DT);
}

interface Landing extends SpiritStrike {
  /** Seconds since the run began. */
  readonly at: number;
}

/** Runs for `seconds`; `clicks` says what is clicked on each step. */
function run(state: SpiritMovesState, seconds: number, clicks: (step: number) => Clicks = () => ({})): { state: SpiritMovesState; landed: Landing[]; counts: number[] } {
  let s = state;
  const landed: Landing[] = [];
  const counts: number[] = [];
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    const out = step(s, clicks(i));
    s = out.state;
    landed.push(...out.strikes.map((strike) => ({ ...strike, at: i * FIXED_DT })));
    counts.push(s.combo.count);
  }
  return { state: s, landed, counts };
}

/** `n` left clicks, one on every second step. */
const quick = (n: number) => (i: number): Clicks => ({ left: i % 2 === 0 && i / 2 < n });
const once = (at: number, clicks: Clicks) => (i: number): Clicks => (i === at ? clicks : {});
/** One click now, then the time until just after strike 1 has landed. */
const afterSwing = (): SpiritMovesState => run(initialSpiritMoves(), SWING.lands + 2 * FIXED_DT, once(0, { left: true })).state;

describe("spec 015a behaviour 1: four strikes that flow into each other", () => {
  it("starts with no combo going", () => {
    expect(initialSpiritMoves().combo.count).toBe(0);
    expect(shownStrike(initialSpiritMoves())).toBeNull();
  });

  it("four fast clicks land the four strikes in order; the kick hits hardest and throws (criteria 1, 5 and 6)", () => {
    const { landed } = run(initialSpiritMoves(), 3, quick(4));
    expect(landed.map((s) => s.blow)).toEqual([1, 2, 3, 4]);
    expect(landed.map((s) => s.damage)).toEqual([SWING.damage, LIVER.damage, ELBOW.damage, KICK.damage]);
    expect(new Set(landed.slice(0, 3).map((s) => s.damage)).size).toBe(1);
    expect(landed[3].damage).toBeGreaterThan(landed[0].damage);
    expect(landed.map((s) => s.pushDistance !== null)).toEqual([false, false, false, true]);
  });

  it("a strike lands clearly after its click, the first one sooner than half a second (criterion 3)", () => {
    const { landed } = run(initialSpiritMoves(), 3, quick(1));
    expect(landed).toHaveLength(1);
    expect(landed[0].at).toBeGreaterThan(0.15);
    expect(landed[0].at).toBeLessThan(0.45);
  });

  it("the elbow and the kick are slower than the punches (criterion 4)", () => {
    const at = run(initialSpiritMoves(), 3, quick(4)).landed.map((s) => s.at);
    expect(at[2] - at[1]).toBeGreaterThan(1.3 * (at[1] - at[0]));
    expect(at[3] - at[2]).toBeGreaterThan(1.3 * (at[1] - at[0]));
  });

  it("clicks beyond the kick are dropped: many fast clicks give one combo (reading 1)", () => {
    const { landed, counts } = run(initialSpiritMoves(), 3, quick(9));
    expect(landed.map((s) => s.blow)).toEqual([1, 2, 3, 4]);
    expect(counts.at(-1)).toBe(0);
  });

  it("a click while the kick still runs is dropped; the first one after it starts again at the swing", () => {
    const kicking = run(initialSpiritMoves(), 1.1, quick(4)).state;
    expect(kicking.combo.count).toBe(4);
    expect(run(kicking, 2, once(0, { left: true })).landed.map((s) => s.blow)).toEqual([4]);
    const done = run(kicking, KICK.next).state;
    expect(done.combo.count).toBe(4);
    const next = step(done, { left: true });
    expect(next.state.combo.count).toBe(1);
  });

  it("the count changes when a strike starts, and goes back to 0 after a pause (criterion 7)", () => {
    const first = step(initialSpiritMoves(), { left: true });
    expect(first.state.combo.count).toBe(1);
    expect(first.strikes).toEqual([]);
    const kept = run(first.state, SWING.guard + COMBO_STATS.pause - 0.1).state;
    expect(kept.combo.count).toBe(1);
    expect(step(kept, { left: true }).state.combo.count).toBe(2);
    const over = run(first.state, SWING.guard + COMBO_STATS.pause + 0.05).state;
    expect(over.combo.count).toBe(0);
    expect(step(over, { left: true }).state.combo.count).toBe(1);
  });

  it("steady clicks go round and round: 1, 2, 3, 4, 1", () => {
    const every = Math.round(0.7 / FIXED_DT);
    const { landed } = run(initialSpiritMoves(), 3.4, (i) => ({ left: i % every === 0 }));
    expect(landed.map((s) => s.blow)).toEqual([1, 2, 3, 4, 1]);
  });

  it("pinned, the combo ends: nothing lands and no click is remembered (reading 12)", () => {
    const swinging = step(step(initialSpiritMoves(), { left: true }).state, { left: true }).state;
    const pinned = step(swinging, { left: true, right: true, canAct: false });
    expect(pinned.strikes).toEqual([]);
    expect(pinned.state.combo.count).toBe(0);
    expect(run(pinned.state, 2).landed).toEqual([]);
  });

  it("an ended combo leaves nothing behind but the right click's wait (criterion 10)", () => {
    const busy = step(run(initialSpiritMoves(), 0.1, once(0, { right: true })).state, { left: true }).state;
    expect(busy.kickWait).toBeGreaterThan(0);
    const ended = endCombo(busy);
    expect(ended.combo).toEqual(initialSpiritMoves().combo);
    expect(ended.kickWait).toBe(busy.kickWait);
    expect(run(ended, 2).landed).toEqual([]);
  });
});

describe("spec 015a reading 16: the strike the game shows", () => {
  it("names each strike from its start until he is back in his guard, 0 to 1", () => {
    let s = initialSpiritMoves();
    const seen: string[] = [];
    let last = { name: "", progress: 0 };
    for (let i = 0; i < 3 / FIXED_DT; i++) {
      s = step(s, quick(4)(i)).state;
      const shown = shownStrike(s);
      if (!shown) continue;
      if (shown.name !== last.name) {
        seen.push(shown.name);
        expect(shown.progress).toBe(0);
      } else expect(shown.progress).toBeGreaterThan(last.progress);
      expect(shown.progress).toBeLessThan(1);
      last = shown;
    }
    expect(seen).toEqual([...STRIKES]);
  });

  it("says when it has landed: on the step it hurts, not before", () => {
    let s = initialSpiritMoves();
    for (let i = 0; i < 3 / FIXED_DT; i++) {
      const before = shownStrike(s);
      const out = step(s, quick(4)(i));
      if (out.strikes.length > 0) {
        expect(before?.landed).toBe(false);
        expect(shownStrike(out.state)?.landed).toBe(true);
      }
      s = out.state;
    }
  });
});

describe("right click is the kick (spec 015a version 5, behaviour 4)", () => {
  /** What one right click on `state` lands, and when. */
  const rightClick = (state: SpiritMovesState) => run(state, 2, once(0, { right: true })).landed;

  it("with no combo: the kick itself, a moment after the click (criterion 8)", () => {
    const { state, strikes } = step(initialSpiritMoves(), { right: true });
    expect(strikes).toEqual([]);
    expect(state.combo.count).toBe(4);
    expect(shownStrike(state)).toMatchObject({ name: "kick", progress: 0 });
    const landed = rightClick(initialSpiritMoves());
    expect(landed).toEqual([expect.objectContaining({ blow: 4, damage: KICK.damage, pushDistance: KICK.distance })]);
    expect(landed[0].at).toBeGreaterThanOrEqual(KICK.lands - 1e-9);
    expect(landed[0].at).toBeLessThan(KICK.lands + 2 * FIXED_DT);
  });

  it.each([1, 2, 3])("in the middle of strike %i it kicks at once: that strike and the remembered clicks are dropped (reading 5)", (count) => {
    let s = initialSpiritMoves();
    for (let i = 0; s.combo.count < count; i++) s = step(s, quick(4)(i)).state;
    s = step(s).state;
    expect(rightClick(s).map((strike) => strike.blow)).toEqual([4]);
  });

  it("after a strike has landed it comes at once too, without waiting for the next strike's turn", () => {
    expect(rightClick(afterSwing())[0].at).toBeLessThan(KICK.lands + 2 * FIXED_DT);
  });

  it("ends the combo: the next left click is the swing", () => {
    const kicked = run(step(initialSpiritMoves(), { right: true }).state, KICK.next).state;
    expect(step(kicked, { left: true }).state.combo.count).toBe(1);
  });

  it("a left and a right click in the same step give the kick alone (reading 5)", () => {
    expect(run(initialSpiritMoves(), 2, once(0, { left: true, right: true })).landed.map((s) => s.blow)).toEqual([4]);
  });

  it("too soon after the last one it does nothing, and the combo goes on (criterion 15, reading 6)", () => {
    const kicked = run(initialSpiritMoves(), KICK.next + FIXED_DT, once(0, { right: true })).state;
    const during = run(kicked, 0.8, (i) => ({ left: i === 0, right: i === 5 }));
    expect(during.landed.map((s) => s.blow)).toEqual([1]);
    expect(during.state.combo.count).toBe(1);
    const mashed = run(initialSpiritMoves(), 3, () => ({ right: true })).landed;
    expect(mashed).toHaveLength(3);
    expect(mashed[1].at - mashed[0].at).toBeCloseTo(KICK.rightClickWait, 1);
  });

  it("does nothing while he is in the 4th click's kick; that kick does not start the wait (reading 6)", () => {
    const kicking = run(initialSpiritMoves(), 1.1, quick(4)).state;
    expect(kicking.combo.count).toBe(4);
    expect(rightClick(kicking).map((s) => s.blow)).toEqual([4]);
    const done = run(kicking, KICK.next).state;
    expect(rightClick(done).map((s) => s.blow)).toEqual([4]);
  });
});
