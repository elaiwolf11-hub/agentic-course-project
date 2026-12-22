/** Spec 015a in the fight: when the four strikes hurt, how they hold him, and what breaks the combo off. */
import { describe, expect, it } from "vitest";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { FIXED_DT } from "../src/sim/config";
import { BRUTE } from "../src/sim/enemies/bruteTuning";
import type { Vec3 } from "../src/sim/attacks";
import type { SimInput } from "../src/sim/input";
import type { Vec2 } from "../src/sim/movement";
import { getMoveStats, getSpiritStats, STRIKES } from "../src/sim/spiritConfig";
import { gameStep, startFight, type Fight } from "./fightSetup";
import { input } from "./helpers";

const AHEAD = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: 0, z: -1 } };
const IN_REACH: Vec2 = { x: 0, z: -1.6 };
const FAR: Vec2 = { x: 45, z: 45 };
/** Nothing stands in the way for 40 m ahead of here. */
const OPEN_LANE: Vec2 = { x: -10, z: 10 };
const W = input({ forward: true });
const LEFT = { punch: true };
const RIGHT = { slash: true };
const BEAM = { feetBeamPressed: true, feetBeamHeld: true };
const { jumpHeight, runSpeed, moves, flight } = SPIRIT_WARRIOR.kit;
/** Longest step into a strike (reading 8), in metres. */
const LONGEST_STEP = 0.5;

const flat = (a: Vec2, b: Vec2): number => Math.hypot(a.x - b.x, a.z - b.z);

/** He stands on the ground; the Brute stands calm at `brute`, and the Ninja, if one is asked for, at `ninja`. */
async function fight(brute: Vec2, ninja?: Vec2): Promise<Fight> {
  const f = await startFight({ random: () => 0.5, brute, ninja, moves, body: { jumpHeight, runSpeed, flight } });
  play(f, 0.2);
  f.combat.placeEnemy("brute", brute, 0);
  f.combat.holdEnemy("brute", true);
  if (ninja) {
    f.combat.placeEnemy("ninja", ninja, 0);
    f.combat.holdEnemy("ninja", true);
  }
  play(f, 0.3);
  expect(f.sim.state.grounded).toBe(true);
  return f;
}

function act(f: Fight, action: Partial<CombatInput> = {}, move: SimInput = input()): CombatEvents {
  return gameStep(f, { ...NO_ACTION, aim: AHEAD, ...action }, move);
}

/** The same action and keys on every step for `seconds`. */
function play(f: Fight, seconds: number, action: Partial<CombatInput> = {}, move: SimInput = input()): CombatEvents[] {
  return Array.from({ length: Math.round(seconds / FIXED_DT) }, () => act(f, action, move));
}

/** Clicks once, then plays until that strike lands; `move` is held all the while. Returns the events of the landing step. */
function strike(f: Fight, move: SimInput = input(), click: Partial<CombatInput> = LEFT): CombatEvents {
  act(f, click, move);
  for (let i = 0; i < 1 / FIXED_DT; i++) {
    const events = act(f, {}, move);
    if (events.blow !== undefined) return events;
  }
  throw new Error("the strike never landed");
}

const blowsOf = (events: readonly CombatEvents[]): number[] => events.flatMap((e) => (e.blow === undefined ? [] : [e.blow]));

describe("spec 015a behaviours 1 and 2: the four strikes in the fight", () => {
  it("four fast clicks hit the Brute four times, each when it lands; the kick throws it (criteria 1, 3, 5 and 6)", async () => {
    const f = await fight(IN_REACH);
    const hp: number[] = [];
    const seen: CombatEvents[] = [];
    let gap = false;
    for (let i = 0; i < 1.5 / FIXED_DT; i++) {
      const before = f.combat.brute!.hp;
      const events = act(f, i < 8 && i % 2 === 0 ? LEFT : {});
      seen.push(events);
      if (events.blow === undefined) expect(f.combat.brute!.hp).toBe(before);
      else hp.push(before - f.combat.brute!.hp);
      const [first, last] = [hp.length > 0, hp.length === STRIKES.length];
      if (first && !last && !f.combat.brute!.stunned) gap = true;
    }
    expect(blowsOf(seen)).toEqual([1, 2, 3, 4]);
    expect(hp).toEqual(STRIKES.map((name) => getMoveStats(name).damage));
    expect(gap).toBe(false);
  });

  it("the kick throws the Brute far, about as far after a right click as after the 4th left click (criterion 6)", async () => {
    const thrown = async (throwIt: (f: Fight) => void): Promise<number> => {
      const f = await fight(FAR);
      f.combat.placeCharacter(OPEN_LANE.x, OPEN_LANE.z, 0);
      f.combat.placeEnemy("brute", { x: OPEN_LANE.x + IN_REACH.x, z: OPEN_LANE.z + IN_REACH.z }, 0);
      f.combat.holdEnemy("brute", true);
      play(f, 0.3);
      const from = f.combat.brute!.position;
      throwIt(f);
      expect(f.combat.brute!.knocked).toBe(true);
      play(f, 3);
      expect(f.combat.brute!.knocked).toBe(false);
      return flat(f.combat.brute!.position, from);
    };
    const kick = await thrown((f) => STRIKES.forEach(() => strike(f)));
    const right = await thrown((f) => strike(f, input(), RIGHT));
    expect(kick).toBeGreaterThan(8);
    expect(right / kick).toBeGreaterThan(0.8);
    expect(right / kick).toBeLessThan(1.2);
  });

  it("a full combo defeats a Ninja at full HP, with the kick and not before (criterion 14, the user's rule)", async () => {
    const f = await fight(FAR, IN_REACH);
    const defeated = STRIKES.map(() => strike(f).ninjaDefeated === true);
    expect(defeated).toEqual([false, false, false, true]);
  });

  it("a Brute the kick sends flying is not hit again by a right click straight after it", async () => {
    const f = await fight(IN_REACH);
    STRIKES.forEach(() => strike(f));
    const { hp } = f.combat.brute!;
    play(f, 0.3); // until he can strike again
    expect(strike(f, input(), RIGHT).punchHit).toBe(false);
    expect(f.combat.brute!.hp).toBe(hp);
  });

  it.each([0, 1, 2, 3])("a right click is the kick at once, %i strikes in; the strike under way hurts nobody (behaviour 4, criterion 8)", async (landed) => {
    const f = await fight(IN_REACH);
    for (let i = 0; i < landed; i++) strike(f);
    if (landed < 3) play(f, 0.1, LEFT); // the next strike is under way, with more clicks remembered
    const { hp } = f.combat.brute!;
    const events = [act(f, RIGHT)];
    expect(f.combat.comboCount).toBe(4);
    events.push(...play(f, 1));
    expect(blowsOf(events)).toEqual([4]);
    expect(f.combat.brute!.hp).toBe(hp - getMoveStats("kick").damage);
  });

  it("in the air and in Flight a right click kicks too (reading 18)", async () => {
    for (const key of ["jump", "flight"] as const) {
      const f = await fight(FAR);
      act(f, {}, input({ [key]: true }));
      play(f, 0.1);
      expect(strike(f, input(), RIGHT).blow).toBe(4);
    }
  });

  it.each([
    ["left", LEFT],
    ["right", RIGHT],
  ])("%s clicks while the feet beam fires change nothing in how it carries him, also along the ground (reading 18)", async (_name, click) => {
    const path = async (clicks: Partial<CombatInput>): Promise<Vec3[]> => {
      const f = await fight(FAR);
      return Array.from({ length: 90 }, (_, i) => {
        const { x, y, z } = f.sim.state.position;
        const ahead = { origin: { x, y: y + 1, z: z + 3 }, direction: { x: 0, y: -0.8, z: -0.6 } }; // at the ground: he skims it
        act(f, { ...(i === 0 ? BEAM : { feetBeamHeld: true, ...clicks }), aim: ahead });
        return f.sim.state.position;
      });
    };
    const plain = await path({});
    expect(Math.max(...plain.map(({ y }) => y)) - Math.min(...plain.map(({ y }) => y))).toBeLessThan(0.2);
    expect(flat(plain.at(-1)!, FAR)).toBeGreaterThan(5);
    expect(await path(click)).toEqual(plain);
  });

  it("while the feet beam fires a right click does nothing (reading 18)", async () => {
    const f = await fight(FAR);
    const events = [act(f, BEAM), ...play(f, 0.5, { feetBeamHeld: true, ...RIGHT })];
    expect(events.every((e) => e.feetBeam !== undefined)).toBe(true);
    expect(f.combat.comboCount).toBe(0);
    expect(blowsOf([...events, ...play(f, 1)])).toEqual([]);
  });

  it("right clicks while the feet beam fires do not make the first kick after it wait (reading 18)", async () => {
    const f = await fight(FAR);
    act(f, BEAM);
    play(f, 0.5, { feetBeamHeld: true, ...RIGHT });
    const after = play(f, 0.2);
    expect(after.at(-1)!.feetBeam).toBeUndefined();
    expect(strike(f, input(), RIGHT).blow).toBe(4);
  });
});

describe("spec 015a behaviour 3: a strike holds him until it lands (criterion 9)", () => {
  it.each([
    ["W", W],
    ["S", input({ back: true })],
    ["A", input({ left: true })],
    ["D", input({ right: true })],
  ])("%s does not move him, in any of the four strikes", async (_keys, move) => {
    const f = await fight(FAR);
    for (const _ of STRIKES) {
      const from = f.sim.state.position;
      strike(f, move);
      expect(flat(f.sim.state.position, from)).toBeLessThan(LONGEST_STEP);
      expect(f.sim.state.grounded).toBe(true);
      play(f, 0.3); // until the next strike can start: between two strikes he is free
    }
  });

  it.each([
    ["the swing", LEFT],
    ["the right click's kick", RIGHT],
  ])("%s stops him out of a full run and out of a Dash", async (_name, click) => {
    for (const dash of [false, true]) {
      const f = await fight(FAR);
      play(f, 0.5, {}, W);
      if (dash) act(f, {}, { ...W, dash: true });
      expect(f.sim.state.dashing).toBe(dash);
      const from = f.sim.state.position;
      strike(f, W, click);
      expect(flat(f.sim.state.position, from)).toBeLessThan(LONGEST_STEP);
    }
  });

  it("his feet are still when each strike lands (criterion 11)", async () => {
    const f = await fight(FAR);
    for (const _ of STRIKES) {
      strike(f, W);
      const from = f.sim.state.position;
      act(f);
      expect(flat(f.sim.state.position, from)).toBeLessThan(0.05);
    }
  });

  it("his step is over before a strike lands, also with W held (criterion 11)", async () => {
    const f = await fight(FAR);
    for (const name of STRIKES) {
      act(f, LEFT, W);
      const places = [f.sim.state.position];
      while (act(f, {}, W).blow === undefined) places.push(f.sim.state.position);
      places.push(f.sim.state.position);
      expect(flat(places.at(-1)!, places.at(-2)!), name).toBeLessThan(0.01);
      play(f, 0.4, {}, W);
    }
  });

  it("he takes a small step into a strike, and never past the Enemy (reading 8)", async () => {
    const f = await fight(FAR);
    const from = f.sim.state.position;
    strike(f);
    expect(from.z - f.sim.state.position.z).toBeGreaterThan(0.02);
    const g = await fight(IN_REACH);
    for (const _ of STRIKES.slice(1)) strike(g);
    expect(g.sim.state.position.z).toBeGreaterThan(g.combat.brute!.position.z + BRUTE.radius);
  });

  it("a held key works again as soon as the strike has landed, before he is back in his guard", async () => {
    const f = await fight(FAR);
    strike(f, W);
    const from = f.sim.state.position;
    play(f, 0.1, {}, W);
    expect(flat(f.sim.state.position, from)).toBeGreaterThan(0.3);
  });

  describe("a jump and a Dash work at once in the middle of a strike, and the combo goes on (criterion 16, reading 7)", () => {
    const DASH_LEFT = input({ left: true, dash: true });
    /** The fight with strike `n` (1 to 4) under way, `seconds` in. */
    async function during(n: number, seconds = 0.05): Promise<Fight> {
      const f = await fight(FAR);
      for (let i = 1; i < n; i++) strike(f);
      act(f, LEFT);
      while (f.combat.comboCount !== n) act(f); // the click waits until this strike can start
      play(f, seconds);
      return f;
    }
    const nextOf = (n: number): number => (n % STRIKES.length) + 1;

    it.each([1, 2, 3, 4])("Space in strike %i", async (n) => {
      const f = await during(n);
      const { y } = f.sim.state.position;
      act(f, {}, input({ jump: true }));
      expect(f.sim.state.grounded).toBe(false);
      expect(f.sim.state.velocity.y).toBeGreaterThan(1);
      const seen = play(f, 0.55); // until the next strike can start
      expect(f.sim.state.position.y - y).toBeGreaterThan(1);
      expect(blowsOf(seen)).toEqual([n]);
      expect(strike(f).blow).toBe(nextOf(n));
    });

    it.each([1, 2, 3, 4])("Shift in strike %i goes as far as a Dash without a combo", async (n) => {
      const [f, plain] = [await during(n), await fight(FAR)];
      const [from, start] = [f.sim.state.position, plain.sim.state.position];
      const seen = [act(f, {}, DASH_LEFT)];
      act(plain, {}, DASH_LEFT);
      expect(f.sim.state).toMatchObject({ dashing: true, dashCharges: plain.sim.state.dashCharges });
      while (plain.sim.state.dashing) {
        seen.push(act(f));
        act(plain);
      }
      expect(flat(f.sim.state.position, from)).toBeCloseTo(flat(plain.sim.state.position, start), 0);
      seen.push(...play(f, 0.35));
      expect(blowsOf(seen)).toEqual([n]);
      expect(strike(f).blow).toBe(nextOf(n));
    });

    it("runs to its end, also when a remembered click starts the next strike in it", async () => {
      const f = await fight(FAR);
      act(f, LEFT);
      act(f, LEFT);
      play(f, getMoveStats("swing").next - 0.1);
      expect(f.combat.comboCount).toBe(1);
      const from = f.sim.state.position;
      const seen = [act(f, {}, DASH_LEFT)];
      while (f.sim.state.dashing) seen.push(act(f));
      expect(f.combat.comboCount).toBe(2);
      expect(flat(f.sim.state.position, from)).toBeGreaterThan(4);
      expect(blowsOf([...seen, ...play(f, 0.5)])).toEqual([1, 2]);
    });

    it("runs to its end, also when a right click starts the kick in it; the kick lands", async () => {
      const [f, plain] = [await during(1), await during(1)];
      const [from, start] = [f.sim.state.position, plain.sim.state.position];
      act(f, {}, DASH_LEFT);
      act(plain, {}, DASH_LEFT);
      const seen = [act(f, RIGHT)];
      act(plain);
      expect(f.combat.comboCount).toBe(4);
      while (plain.sim.state.dashing) {
        seen.push(act(f));
        act(plain);
      }
      expect(flat(f.sim.state.position, from)).toBeCloseTo(flat(plain.sim.state.position, start), 0);
      expect(blowsOf([...seen, ...play(f, 0.5)])).toEqual([4]);
    });

    it.each([1, 2, 3, 4])("Shift with no move key in strike %i goes the way the camera faces", async (n) => {
      for (const yaw of [0, 1.5]) {
        const f = await during(n);
        const from = f.sim.state.position;
        act(f, {}, input({ dash: true, yaw }));
        while (f.sim.state.dashing) act(f, {}, input({ yaw }));
        const { x, z } = f.sim.state.position;
        const went = flat(f.sim.state.position, from);
        expect(went).toBeGreaterThan(4);
        expect((x - from.x) / went).toBeCloseTo(-Math.sin(yaw), 1);
        expect((z - from.z) / went).toBeCloseTo(-Math.cos(yaw), 1);
      }
    });

    it.each(["dash", "jump"] as const)("A held since before the click gives the direction of a %s", async (key) => {
      const f = await fight(FAR);
      const held = input({ left: true });
      play(f, 0.2, {}, held);
      act(f, LEFT, held);
      play(f, 0.05, {}, held);
      const from = f.sim.state.position;
      act(f, {}, input({ left: true, [key]: true }));
      expect(f.sim.state.velocity.x).toBeLessThan(-1); // from the very press, not only later in the air
      play(f, 0.2, {}, held);
      expect(f.sim.state.position.x - from.x).toBeLessThan(-0.8);
      expect(Math.abs(f.sim.state.position.z - from.z)).toBeLessThan(LONGEST_STEP);
    });

    it("a strike that has not landed when the Dash ends holds him again", async () => {
      const f = await during(3, 0.02);
      act(f, {}, DASH_LEFT);
      while (f.sim.state.dashing) act(f, {}, W);
      act(f, {}, W);
      const from = f.sim.state.position;
      while (act(f, {}, W).blow === undefined) expect(flat(f.sim.state.position, from)).toBeLessThan(0.1);
      play(f, 0.2, {}, W);
      expect(flat(f.sim.state.position, from)).toBeGreaterThan(0.3);
    });

    it("with no Dash charge left Shift does nothing, and the strike still holds him", async () => {
      const f = await fight(FAR);
      while (f.sim.state.dashCharges > 0) {
        act(f, {}, DASH_LEFT);
        play(f, 0.3);
      }
      act(f, LEFT);
      const from = f.sim.state.position;
      act(f, {}, DASH_LEFT);
      expect(blowsOf(play(f, 0.3, {}, input({ left: true })))).toEqual([1]);
      expect(flat(f.sim.state.position, from)).toBeLessThan(LONGEST_STEP + 0.2);
    });

    it("a Dash or a jump at the very moment of the click works too", async () => {
      const f = await fight(FAR);
      act(f, LEFT, DASH_LEFT);
      expect(f.sim.state.dashing).toBe(true);
      act(f);
      expect(f.sim.state.dashing).toBe(true);
      const g = await fight(FAR);
      act(g, LEFT, input({ jump: true }));
      expect(g.sim.state.grounded).toBe(false);
    });
  });

  it("in a jump he is not held (reading 9)", async () => {
    const f = await fight(FAR);
    act(f, {}, input({ jump: true }));
    play(f, 0.1);
    const from = f.sim.state.position;
    strike(f, W);
    expect(f.sim.state.grounded).toBe(false);
    expect(flat(f.sim.state.position, from)).toBeGreaterThan(1);
  });

  it("F starts Flight at once, also in the middle of a strike (spec 014 reading 13)", async () => {
    const f = await fight(FAR);
    act(f, LEFT);
    act(f, {}, input({ flight: true }));
    expect(f.sim.state.inFlight).toBe(true);
  });

  it("an Enemy's hit throws him all the same, and the combo goes on (reading 12)", async () => {
    const f = await fight(FAR);
    act(f, LEFT);
    act(f, LEFT);
    f.sim.knockback({ x: 12, y: 5, z: 0 });
    const from = f.sim.state.position;
    expect(blowsOf(play(f, 1))).toEqual([1, 2]);
    expect(flat(f.sim.state.position, from)).toBeGreaterThan(2);
  });
});

describe("spec 015a: what breaks the combo off, and what does not", () => {
  it.each([0, 1, 2, 3])("the feet beam in the middle of a strike ends the combo, %i strikes in (criterion 10)", async (landed) => {
    const f = await fight(FAR);
    for (let i = 0; i < landed; i++) strike(f);
    play(f, 0.1, LEFT);
    expect(f.combat.comboCount).toBeGreaterThan(0);
    const beam = [act(f, BEAM), ...play(f, 0.5, { feetBeamHeld: true, punch: true })];
    expect(beam.every((e) => e.feetBeam !== undefined)).toBe(true);
    expect(f.combat.comboCount).toBe(0);
    expect(blowsOf([...beam, ...play(f, 1.5)])).toEqual([]);
    expect(strike(f).blow).toBe(1);
  });

  it("with too little ki there is no beam, and the combo goes on (reading 10)", async () => {
    const f = await fight(FAR);
    f.combat.setKi(0);
    act(f, LEFT);
    act(f, LEFT);
    const events = [act(f, BEAM), ...play(f, 1, { feetBeamHeld: true })];
    expect(events.some((e) => e.feetBeam !== undefined)).toBe(false);
    expect(blowsOf(events)).toEqual([1, 2]);
  });

  it("the ki blast and the energy wave fire in the middle of it, and it goes on (reading 10)", async () => {
    const f = await fight(FAR);
    for (let i = 0; i < 4; i++) act(f, LEFT);
    const events = [act(f, { kiBlast: true }), ...play(f, 0.3), act(f, { ctrlLeft: true }), ...play(f, 1)];
    expect(events.some((e) => e.kiBlastFired)).toBe(true);
    expect(events.some((e) => e.wave !== undefined)).toBe(true);
    expect(blowsOf(events)).toEqual([1, 2, 3, 4]);
  });

  it("C charges no ki until he is back in his guard, and the clicks still count (reading 11)", async () => {
    const f = await fight(FAR);
    f.combat.setKi(20);
    act(f, LEFT);
    for (const until = getMoveStats("swing").next + getMoveStats("liver").guard, t = { now: 0 }; t.now < until - 0.05; t.now += FIXED_DT) {
      act(f, { charge: true, punch: t.now < 0.03 });
      expect(f.combat.ki!.charging).toBe(false);
    }
    expect(f.combat.comboCount).toBeGreaterThan(1);
    play(f, 3, { charge: true });
    expect(f.combat.ki!.charging).toBe(true);
    expect(f.combat.ki!.ki).toBeGreaterThan(20 + getSpiritStats().kiChargeRate);
  });

  it("C held in the middle of a strike does not stop a right click: he kicks (reading 18)", async () => {
    const f = await fight(FAR);
    act(f, LEFT);
    play(f, 0.1, { charge: true });
    const events = [act(f, { charge: true, ...RIGHT })];
    expect(f.combat.comboCount).toBe(4);
    events.push(...play(f, 0.5, { charge: true }));
    expect(blowsOf(events)).toEqual([4]);
  });

  it.each([
    ["the swing", LEFT],
    ["the kick", RIGHT],
  ])("a click with C held in a run counts: %s starts, and he charges only after it (reading 11)", async (_name, click) => {
    const f = await fight(FAR);
    play(f, 0.5, { charge: true }, W);
    expect(Math.hypot(f.sim.state.velocity.x, f.sim.state.velocity.z)).toBeGreaterThan(runSpeed / 2);
    const events = [act(f, { charge: true, ...click }, W)];
    expect(f.combat.comboCount).toBe(click === LEFT ? 1 : 4);
    expect(f.combat.ki!.charging).toBe(false);
    events.push(...play(f, 0.3, { charge: true }, W));
    expect(blowsOf(events)).toEqual([click === LEFT ? 1 : 4]);
  });

  it("Run over in the middle of a strike ends the combo at once, and nothing of it is left on him (reading 12)", async () => {
    /** The Ninja alone fights him, so nothing pins him. He clicks once, on step `clickAt`; returns the step he dies on. */
    const untilRunOver = async (clickAt: number): Promise<{ f: Fight; step: number }> => {
      const f = await fight(FAR, { x: 0, z: -6 });
      f.combat.holdEnemy("ninja", false);
      for (let step = 0; step < 120 / FIXED_DT; step++) {
        if (step === clickAt + 1) expect(f.combat.comboCount).toBe(1);
        const events = act(f, step === clickAt ? LEFT : {});
        expect(f.sim.state.pinned).toBe(false);
        expect(events.blow).toBeUndefined();
        if (events.runOverStarted) return { f, step };
      }
      throw new Error("he never died");
    };
    const { step } = await untilRunOver(-2);
    const { f, step: again } = await untilRunOver(step - 3);
    expect(again).toBe(step); // the same fight, now with a swing three steps old
    while (f.combat.runOver) {
      expect(f.combat.comboCount).toBe(0);
      expect(f.combat.move.name).toBe("none");
      expect(f.combat.strikeAims).toBe(false);
      act(f);
    }
    expect(blowsOf(play(f, 1))).toEqual([]);
  });
});
