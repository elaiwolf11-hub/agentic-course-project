/** Spec 015a as plain logic: the four-hit combo, and spec 007a's knock-away with its stronger one after a landed strike. */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { getMoveStats, STRIKES } from "../src/sim/spiritConfig";
import { endCombo, initialSpiritMoves, shownStrike, stepSpiritMoves, type SpiritMovesState, type SpiritStrike } from "../src/sim/spiritMoves";

const COMBO_STATS = getMoveStats("combo");
const KNOCK_AWAY_STATS = getMoveStats("knockAway");
const FINISHER_STATS = getMoveStats("finisher");
const [SWING, LIVER, ELBOW, KICK] = STRIKES.map((name) => getMoveStats(name));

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
    expect(landed.every((s) => s.kind === "blow" && !s.finisher)).toBe(true);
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

  it("an ended combo leaves nothing behind but the knock-away's wait (criterion 10)", () => {
    const busy = step(run(initialSpiritMoves(), 0.1, once(0, { right: true })).state, { left: true }).state;
    const ended = endCombo(busy);
    expect(ended.combo).toEqual(initialSpiritMoves().combo);
    expect(ended.knockCooldown).toBe(busy.knockCooldown);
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

describe("the knock-away (spec 007a criteria 3 and 5, spec 015a criterion 8)", () => {
  it("alone: 12 damage and a 6 m push", () => {
    const { strikes } = step(initialSpiritMoves(), { right: true });
    expect(strikes).toHaveLength(1);
    expect(strikes[0]).toMatchObject({ kind: "knock", damage: KNOCK_AWAY_STATS.damage, pushDistance: KNOCK_AWAY_STATS.distance, finisher: false });
  });

  it("after a landed strike it is the stronger one: twice as far, 20 damage, and it ends the combo", () => {
    const { state, strikes } = step(afterSwing(), { right: true });
    expect(strikes[0]).toMatchObject({ kind: "knock", damage: FINISHER_STATS.damage, pushDistance: FINISHER_STATS.distance, finisher: true });
    expect(FINISHER_STATS.distance).toBeCloseTo(2 * KNOCK_AWAY_STATS.distance, 5);
    expect(state.combo.count).toBe(0);
    expect(step(state, { left: true }).state.combo.count).toBe(1);
  });

  it("before the first strike has landed it is the plain one, and that strike is dropped (reading 5)", () => {
    const swinging = step(initialSpiritMoves(), { left: true }).state;
    const { state, strikes } = step(swinging, { right: true });
    expect(strikes).toHaveLength(1);
    expect(strikes[0]).toMatchObject({ kind: "knock", damage: KNOCK_AWAY_STATS.damage, finisher: false });
    expect(run(state, 2).landed).toEqual([]);
  });

  it("later in the combo it drops the strike that has not landed, with its remembered clicks (reading 6)", () => {
    const punching = run(initialSpiritMoves(), SWING.next + 3 * FIXED_DT, quick(4)).state;
    expect(punching.combo.count).toBe(2);
    const { state, strikes } = step(punching, { right: true });
    expect(strikes.map((s) => s.finisher)).toEqual([true]);
    expect(run(state, 2).landed).toEqual([]);
  });

  it("a left and a right click in the same step throw the plain knock-away alone", () => {
    const { strikes, state } = step(initialSpiritMoves(), { left: true, right: true });
    expect(strikes.map((s) => [s.kind, s.finisher])).toEqual([["knock", false]]);
    expect(state.combo.count).toBe(0);
  });

  it("after the combo has ended by itself it is a knock-away alone again", () => {
    const paused = run(afterSwing(), SWING.guard + COMBO_STATS.pause).state;
    expect(step(paused, { right: true }).strikes[0].finisher).toBe(false);
  });

  it("has a 1 s cooldown; a right click during it does nothing and the combo goes on", () => {
    const knocked = step(initialSpiritMoves(), { right: true }).state;
    const during = run(knocked, 0.6, (i) => ({ left: i === 0, right: i === 5 }));
    expect(during.landed.map((s) => s.blow)).toEqual([1]);
    expect(during.state.combo.count).toBe(1);
    const ready = run(knocked, KNOCK_AWAY_STATS.cooldown).state;
    expect(step(ready, { right: true }).strikes).toHaveLength(1);
  });

  it("the kick does not use up its cooldown (reading 6)", () => {
    const kicked = run(initialSpiritMoves(), 1.25, quick(4));
    expect(kicked.landed).toHaveLength(4);
    expect(step(kicked.state, { right: true }).strikes).toHaveLength(1);
  });
});
