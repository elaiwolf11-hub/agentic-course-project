import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, CHARACTER_RADIUS, FIXED_DT, GRAVITY } from "../src/sim/config";
import { CHARACTER_MAX_HP } from "../src/sim/combatConfig";
import { Combat, NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { BruteActor } from "../src/sim/enemies/bruteActor";
import { BruteBody } from "../src/sim/enemies/bruteBody";
import { BRUTE } from "../src/sim/enemies/bruteTuning";
import type { Vec2 } from "../src/sim/movement";
import { NO_INPUT, type SimInput } from "../src/sim/input";
import type { Simulation } from "../src/sim/simulation";
import { input, makeSim, run } from "./helpers";

const TOUCHING = BRUTE.radius + CHARACTER_RADIUS;
const SEGMENTS = BRUTE.height / 2 - BRUTE.radius + (BODY_HEIGHT / 2 - CHARACTER_RADIUS);

interface Fight {
  readonly sim: Simulation;
  readonly combat: Combat;
}

async function fight(spot: Vec2): Promise<Fight> {
  const sim = await makeSim();
  const combat = new Combat(sim, { pickSpawn: () => spot });
  return { sim, combat };
}

function act(f: Fight, move: SimInput = NO_INPUT, action: Partial<CombatInput> = {}): CombatEvents {
  f.sim.step(move, FIXED_DT);
  return f.combat.step({ ...NO_ACTION, ...action }, FIXED_DT);
}

/** How far apart the two capsules' surfaces are (negative: inside each other). */
function gap(f: Fight): number {
  const p = f.sim.state.position;
  const b = f.combat.brute!.position;
  const vertical = Math.max(0, Math.abs(p.y - b.y) - SEGMENTS);
  return Math.hypot(Math.hypot(p.x - b.x, p.z - b.z), vertical) - TOUCHING;
}

const feet = (f: Fight): number => f.combat.brute!.feetHeight;
const flat = (a: { x: number; z: number }, b: { x: number; z: number }): number => Math.hypot(a.x - b.x, a.z - b.z);

/** Steps until the Brute shows "leaping" (the crouch); returns the seconds it took. */
function untilLeaping(f: Fight, move: SimInput = NO_INPUT): number {
  let t = 0;
  while (f.combat.brute?.state !== "leaping" && t < 3) {
    act(f, move);
    t += FIXED_DT;
  }
  return t;
}

/** Steps until the Brute's feet have left the ground. */
function untilAirborne(f: Fight): void {
  for (let i = 0; i < 60 && feet(f) < 0.3; i++) act(f);
}

describe("the leap in the Stage (spec 005 items 3 to 7)", () => {
  it("at a still Character 10 m away it crouches and leaps within about 1 s and peaks 4 to 5 m up", async () => {
    const f = await fight({ x: 10, z: 0 });
    act(f);
    expect(untilLeaping(f)).toBeLessThan(1);
    const takeOffFeet = feet(f);
    let peak = takeOffFeet;
    for (let i = 0; i < 90; i++) {
      act(f);
      peak = Math.max(peak, feet(f));
    }
    expect(peak - takeOffFeet).toBeGreaterThan(4);
    expect(peak - takeOffFeet).toBeLessThan(5);
  });

  it("at a still Character 14 m away it also leaps within about 1 s", async () => {
    const f = await fight({ x: 14, z: 0 });
    act(f);
    expect(untilLeaping(f)).toBeLessThan(1);
    untilAirborne(f);
    expect(feet(f)).toBeGreaterThan(0.3);
  });

  it("a Character that steps about 2 m aside after take-off is not landed on, but the landing within 3 m takes 10 HP once", async () => {
    const f = await fight({ x: 10, z: 0 });
    untilLeaping(f);
    untilAirborne(f);
    const events: CombatEvents[] = [];
    let pinned = false;
    // Walk sideways (along -z, the camera's forward) until it is about 2 m off the leap line.
    for (let i = 0; i < 120; i++) {
      const aside = Math.abs(f.sim.state.position.z) < 2;
      events.push(act(f, aside ? input({ forward: true }) : NO_INPUT));
      pinned ||= f.sim.state.pinned;
    }
    const ring = events.find((e) => e.shockwave);
    expect(pinned).toBe(false);
    expect(ring).toBeDefined();
    expect(events.filter((e) => e.shockwave?.hitCharacter)).toHaveLength(1);
    expect(f.combat.health.hp).toBe(CHARACTER_MAX_HP - 10);
  });

  it("first touches down (the Character or the ground) within 1 m flat of the Character's spot at take-off", async () => {
    const f = await fight({ x: 10, z: 0 });
    untilLeaping(f);
    const spot = f.sim.state.position;
    untilAirborne(f);
    let touchdown: { x: number; z: number } | null = null;
    for (let i = 0; i < 120 && !touchdown; i++) {
      act(f);
      if (f.sim.state.pinned || feet(f) < 0.05) touchdown = f.combat.brute!.position;
    }
    expect(touchdown).not.toBeNull();
    expect(flat(touchdown!, spot)).toBeLessThan(1);
  });

  it("a leap onto a standing Character pins it about 0.2 s, then 10 HP once and a push; they never overlap", async () => {
    const f = await fight({ x: 10, z: 0 });
    untilLeaping(f);
    let worst = Infinity;
    let pinnedSteps = 0;
    let pinnedAt: { x: number; z: number } | null = null;
    const events: CombatEvents[] = [];
    for (let i = 0; i < 180; i++) {
      // The player stands still until it is pinned, then tries to run and punch the whole time.
      const trying = pinnedAt !== null;
      const e = trying ? act(f, input({ forward: true }), { punch: true }) : act(f);
      events.push(e);
      worst = Math.min(worst, gap(f));
      if (f.sim.state.pinned) {
        pinnedSteps++;
        pinnedAt ??= f.sim.state.position;
        expect(flat(f.sim.state.position, pinnedAt)).toBeLessThan(1e-6);
        expect(e.punched).toBe(false);
      }
    }
    expect(pinnedSteps * FIXED_DT).toBeGreaterThan(0.15);
    expect(pinnedSteps * FIXED_DT).toBeLessThan(0.3);
    expect(worst).toBeGreaterThanOrEqual(-0.05);
    expect(events.filter((e) => e.shockwave?.hitCharacter)).toHaveLength(1);
    expect(f.combat.health.hp).toBe(CHARACTER_MAX_HP - 10);
    expect(events.some((e) => e.knockedBack)).toBe(true);
  });

  it("while pinned the Brute is on top of the Character: centred over it, feet on its head (item 9)", async () => {
    const f = await fight({ x: 10, z: 0 });
    untilLeaping(f);
    let checked = 0;
    for (let i = 0; i < 180; i++) {
      act(f);
      if (!f.sim.state.pinned) continue;
      const p = f.sim.state.position;
      const headTop = p.y + BODY_HEIGHT / 2;
      expect(flat(f.combat.brute!.position, p)).toBeLessThan(0.3);
      expect(feet(f)).toBeGreaterThanOrEqual(headTop - 0.05);
      expect(feet(f)).toBeLessThan(headTop + 0.3);
      expect(gap(f)).toBeGreaterThanOrEqual(-0.05);
      checked++;
    }
    expect(checked).toBeGreaterThan(5);
  });

  it("the pin's push throws the Character on the way the Brute leapt (it came from +x)", async () => {
    const f = await fight({ x: 10, z: 0 });
    untilLeaping(f);
    let pinnedAt: { x: number; z: number } | null = null;
    for (let i = 0; i < 180 && !(pinnedAt && !f.sim.state.pinned); i++) {
      act(f);
      if (f.sim.state.pinned) pinnedAt ??= f.sim.state.position;
    }
    expect(pinnedAt).not.toBeNull();
    for (let i = 0; i < 40; i++) act(f);
    const p = f.sim.state.position;
    expect(pinnedAt!.x - p.x).toBeGreaterThan(3);
    expect(Math.abs(p.z - pinnedAt!.z)).toBeLessThan(0.5);
  });

  it("every pin throws the Character clear and the Brute comes down on the spot, from any direction (verify run 3)", async () => {
    const wrong: string[] = [];
    let pins = 0;
    for (const distance of [9, 13]) {
      for (let a = 0; a < 24; a++) {
        const angle = (a / 24) * Math.PI * 2;
        const f = await fight({ x: Math.cos(angle) * distance, z: Math.sin(angle) * distance });
        let pinnedAt: { x: number; z: number } | null = null;
        let bruteDown: { x: number; z: number } | null = null;
        let afterPin = 0;
        for (let i = 0; i < 400 && afterPin < 30; i++) {
          act(f);
          if (f.sim.state.pinned) pinnedAt ??= { ...f.sim.state.position };
          else if (pinnedAt) afterPin++;
          if (pinnedAt && !f.sim.state.pinned && !bruteDown && feet(f) < 0.05) bruteDown = { ...f.combat.brute!.position };
        }
        if (!pinnedAt) continue;
        pins++;
        const where = `${distance} m, ${a * 15}°`;
        const thrown = flat(f.sim.state.position, pinnedAt);
        if (thrown < 3) wrong.push(`${where}: thrown ${thrown.toFixed(2)} m`);
        if (!bruteDown || flat(bruteDown, pinnedAt) > 1) wrong.push(`${where}: Brute down ${bruteDown ? flat(bruteDown, pinnedAt).toFixed(2) : "never"} m off`);
      }
    }
    expect(pins).toBeGreaterThan(30);
    expect(wrong).toEqual([]);
  }, 120000);

  it("the pin's push lifts the Character like any shockwave push (item 9: the same push)", async () => {
    const f = await fight({ x: 10, z: 0 });
    untilLeaping(f);
    while (!f.sim.state.pinned) act(f);
    while (f.sim.state.pinned) act(f);
    const ground = f.sim.state.position.y;
    let highest = ground;
    for (let i = 0; i < 60; i++) {
      act(f);
      highest = Math.max(highest, f.sim.state.position.y);
    }
    expect(highest - ground).toBeGreaterThan(0.4);
  });

  it("afterwards the Brute is on the ground about where the Character stood", async () => {
    const f = await fight({ x: 10, z: 0 });
    untilLeaping(f);
    const spot = f.sim.state.position;
    for (let i = 0; i < 90; i++) act(f);
    expect(feet(f)).toBeLessThan(0.1);
    expect(flat(f.combat.brute!.position, spot)).toBeLessThan(1.5);
  });

  it("after a pin it drops straight down: first touches the ground within 0.5 m of the spot (verify run 2)", async () => {
    const f = await fight({ x: 10, z: 0 });
    untilLeaping(f);
    const spot = f.sim.state.position;
    while (!f.sim.state.pinned) act(f);
    while (f.sim.state.pinned) act(f);
    for (let i = 0; i < 120 && feet(f) > 0.1; i++) act(f);
    expect(feet(f)).toBeLessThan(0.1);
    expect(flat(f.combat.brute!.position, spot)).toBeLessThan(0.5);
  });

  it("does not steer: a Character that dashes sideways right after take-off is not landed on", async () => {
    const f = await fight({ x: 10, z: 0 });
    untilLeaping(f);
    untilAirborne(f);
    act(f, input({ forward: true, dash: true }));
    let pinned = false;
    let sideways = 0;
    for (let i = 0; i < 90 && feet(f) > 0.1; i++) {
      act(f, input({ forward: true }));
      pinned ||= f.sim.state.pinned;
      sideways = Math.max(sideways, Math.abs(f.combat.brute!.position.z));
    }
    expect(pinned).toBe(false);
    expect(feet(f)).toBeLessThan(0.1);
    expect(sideways).toBeLessThan(0.01);
  });

  it("a Character in the air at touchdown is not pinned, and they never overlap (spec 005 notes: Pin)", async () => {
    const f = await fight({ x: 10, z: 0 });
    untilLeaping(f);
    untilAirborne(f);
    let jumped = false;
    let pinned = false;
    let worst = Infinity;
    let lastFeet = feet(f);
    for (let i = 0; i < 150; i++) {
      // Jump once the Brute is coming down and its feet are just above the Character's head.
      const falling = feet(f) < lastFeet;
      lastFeet = feet(f);
      const jump = !jumped && falling && feet(f) < BODY_HEIGHT + 1.2;
      if (jump) jumped = true;
      act(f, input({ jump }));
      pinned ||= f.sim.state.pinned;
      worst = Math.min(worst, gap(f));
    }
    expect(jumped).toBe(true);
    expect(pinned).toBe(false);
    expect(worst).toBeGreaterThanOrEqual(-0.05);
  });

  it("pinned with its back to a box face: the Brute still comes down off it soon after", async () => {
    // The first box's face is at z -9; the Brute leaps in from +z, so the push points into the box.
    const sim = await makeSim({ start: { x: 0, z: -8.4 } });
    run(sim, 0.2);
    const f: Fight = { sim, combat: new Combat(sim, { pickSpawn: () => ({ x: 0, z: 1 }) }) };
    untilLeaping(f);
    let pinEnded = -1;
    let worst = Infinity;
    let feetAtPinEnd = 0;
    let highestAfter = 0;
    for (let i = 0; i < 240; i++) {
      const wasPinned = f.sim.state.pinned;
      act(f);
      worst = Math.min(worst, gap(f));
      if (wasPinned && !f.sim.state.pinned) {
        pinEnded = i;
        feetAtPinEnd = feet(f);
      }
      if (pinEnded >= 0) highestAfter = Math.max(highestAfter, feet(f));
      if (pinEnded >= 0 && i - pinEnded > 60) break;
    }
    expect(pinEnded).toBeGreaterThanOrEqual(0);
    // It steps down off the Character; no hop up off its head.
    expect(highestAfter).toBeLessThanOrEqual(feetAtPinEnd + 0.01);
    expect(feet(f)).toBeLessThan(0.1);
    expect(worst).toBeGreaterThanOrEqual(-0.05);
  });

  it("the pin ends at once when the Brute is erased", async () => {
    const f = await fight({ x: 10, z: 0 });
    untilLeaping(f);
    for (let i = 0; i < 120 && !f.sim.state.pinned; i++) act(f);
    expect(f.sim.state.pinned).toBe(true);
    act(f, NO_INPUT, { erase: true });
    expect(f.sim.state.pinned).toBe(false);
    expect(f.combat.brute).toBeNull();
  });

  it("never leaps inside 5 m", async () => {
    const f = await fight({ x: 4, z: 0 });
    const states: string[] = [];
    for (let i = 0; i < 120; i++) {
      act(f);
      states.push(f.combat.brute?.state ?? "none");
    }
    expect(states).not.toContain("leaping");
  });
});

describe("no leap when the arc is blocked (spec 005 item 6)", () => {
  it("a 3 m box right in front of the Character: no leap, it walks toward the Character", async () => {
    // The first box spans z -15 to -9 and is 3 m high; the Character stands just past its far face.
    const sim = await makeSim({ start: { x: 0, z: -8.3 } });
    run(sim, 0.2);
    const brute = new BruteActor(sim, { x: 0, z: -21 });
    const labels: string[] = [];
    for (let i = 0; i < 60; i++) {
      sim.step(NO_INPUT, FIXED_DT);
      brute.step(sim.state, FIXED_DT);
      labels.push(brute.state);
    }
    expect(labels).not.toContain("leaping");
    expect(brute.position.z).toBeGreaterThan(-21 + 1);
  });

  it("the climb is checked too: a path rising into a box face is not clear, even toward a higher target", async () => {
    // The first box spans z -15 to -9 and is 3 m high. This path climbs from the ground straight into its face.
    const sim = await makeSim({ start: { x: 20, z: 20 } });
    const body = new BruteBody(sim, { x: 0, z: -6 });
    const path = Array.from({ length: 13 }, (_, i) => ({ x: 0, y: i * 0.2, z: -6 - i * 0.5 }));
    expect(body.leapPathClear(path, 2.9)).toBe(false);
    const open = path.map((q) => ({ ...q, x: q.x + 20 }));
    expect(body.leapPathClear(open, 2.9)).toBe(true);
  });

  it("the same distance on open ground: it leaps", async () => {
    const sim = await makeSim({ start: { x: 20, z: -8.3 } });
    run(sim, 0.2);
    const brute = new BruteActor(sim, { x: 20, z: -21 });
    const labels: string[] = [];
    for (let i = 0; i < 60; i++) {
      sim.step(NO_INPUT, FIXED_DT);
      brute.step(sim.state, FIXED_DT);
      labels.push(brute.state);
    }
    expect(labels).toContain("leaping");
  });
});

describe("too high to come down on (spec 005 v1.4)", () => {
  async function onTheBoxTop(): Promise<Fight> {
    // The first box spans z -15 to -9 and is 3 m high: the Character's head (4.8 m) is above the leap's peak.
    const sim = await makeSim({ start: { x: 0, z: -12, feetHeight: 3.05 } });
    run(sim, 0.3);
    return { sim, combat: new Combat(sim, { pickSpawn: () => ({ x: 0, z: -23 }) }) };
  }

  it("the side contact is the hit: 10 HP and a push at the touch, never a pin, and nothing more from the landing", async () => {
    const f = await onTheBoxTop();
    untilLeaping(f);
    let pinned = false;
    let hitWhileLeaping = false;
    let afterLeap = 0;
    // Through the leap and a short while after its landing (too short for a strike's wind-up).
    for (let i = 0; i < 240 && afterLeap < 20; i++) {
      const before = f.combat.health.hp;
      const leaping = f.combat.brute!.state === "leaping";
      act(f);
      pinned ||= f.sim.state.pinned;
      // Hit at the touch, with the Brute still in the air above the box top (3 m).
      if (f.combat.health.hp < before && leaping && feet(f) > 3.1) hitWhileLeaping = true;
      if (!leaping && f.combat.brute!.state !== "leaping") afterLeap++;
    }
    expect(pinned).toBe(false);
    expect(hitWhileLeaping).toBe(true);
    expect(CHARACTER_MAX_HP - f.combat.health.hp).toBe(10);
  });
});

describe("where it aims (spec 005 item 7)", () => {
  it("at a Character in the air above the first box, it aims at the box top under it", async () => {
    const sim = await makeSim();
    const brute = new BruteActor(sim, { x: 0, z: -24 });
    const spot = brute.leapSpot({ ...sim.state, position: { x: 0, y: 6, z: -12 }, grounded: false });
    expect(spot.y).toBeCloseTo(3, 1);
    expect(spot.x).toBeCloseTo(0, 5);
    expect(spot.z).toBeCloseTo(-12, 5);
  });

  it("at a standing Character it aims at its feet", async () => {
    const sim = await makeSim();
    run(sim, 0.3);
    const brute = new BruteActor(sim, { x: 0, z: 10 });
    expect(brute.leapSpot(sim.state).y).toBeCloseTo(0, 1);
  });

  it("at a Character moving through the air it aims where it would land as things stand (v1.6, answer B)", async () => {
    const sim = await makeSim();
    const brute = new BruteActor(sim, { x: 0, z: 10 });
    const feetUp = 3 - BODY_HEIGHT / 2;
    const fall = Math.sqrt((2 * feetUp) / GRAVITY);
    const state = { ...sim.state, position: { x: 0, y: 3, z: 0 }, velocity: { x: 6, y: 0, z: 0 }, grounded: false };
    const spot = brute.leapSpot(state);
    expect(spot.x).toBeCloseTo(6 * fall, 0);
    expect(spot.z).toBeCloseTo(0, 5);
    expect(spot.y).toBeCloseTo(0, 1);
  });

  it("a Character that jumps and runs on at take-off: the Brute comes down within about 1.5 m of where it lands", async () => {
    const f = await fight({ x: 10, z: 0 });
    untilLeaping(f);
    let since = 0;
    let airborne = false;
    let bruteDown: { x: number; z: number } | null = null;
    let landed: { x: number; z: number } | null = null;
    let wasGrounded = f.sim.state.grounded;
    for (let i = 0; i < 300 && !(bruteDown && landed); i++) {
      act(f, input({ back: true, jump: since < FIXED_DT }));
      since += FIXED_DT;
      airborne ||= feet(f) > 0.3;
      const p = f.sim.state.position;
      if (airborne && !bruteDown && (f.sim.state.pinned || feet(f) < 0.05)) bruteDown = { ...f.combat.brute!.position };
      if (!landed && since > 0.1 && f.sim.state.grounded && !wasGrounded) landed = { x: p.x, z: p.z };
      wasGrounded = f.sim.state.grounded;
    }
    expect(bruteDown).not.toBeNull();
    expect(landed).not.toBeNull();
    expect(Math.abs(landed!.z)).toBeGreaterThan(3);
    expect(flat(bruteDown!, landed!)).toBeLessThan(1.5);
  });

  it("it commits at take-off: a double jump away after take-off dodges it", async () => {
    const f = await fight({ x: 10, z: 0 });
    untilLeaping(f);
    act(f, input({ jump: true }));
    untilAirborne(f);
    act(f, input({ jump: true, back: true }));
    let pinned = false;
    let bruteDown: { x: number; z: number } | null = null;
    for (let i = 0; i < 200 && !bruteDown; i++) {
      act(f, input({ back: true }));
      pinned ||= f.sim.state.pinned;
      if (feet(f) < 0.05) bruteDown = { ...f.combat.brute!.position };
    }
    expect(pinned).toBe(false);
    expect(bruteDown).not.toBeNull();
    expect(flat(bruteDown!, { x: 0, z: 0 })).toBeLessThan(1.5);
  });
});
