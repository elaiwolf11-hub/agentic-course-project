/**
 * Spec 014 criterion 3: the keys move him in Flight, also while an Enemy's body touches his (verify round 1). The scenes are
 * played in the real fight until the Brute stands against him; there the engine once counted a move along him as a move into him.
 */
import { describe, expect, it } from "vitest";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { NO_ACTION } from "../src/sim/combat";
import { FIXED_DT } from "../src/sim/config";
import { NO_INPUT, type SimInput } from "../src/sim/input";
import { input, makeSim, run } from "./helpers";
import { gameStep, seeded, startFight, type Fight } from "./fightSetup";

const AIM = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: 0, z: -1 } };
const BRUTE_AWAY = 6;
/** The two bodies touch when their middles are this near on the ground plane, with a hair to spare (metres). */
const TOUCHING = 1.06;
/** Nearer than this one body would be inside the other (metres). */
const INSIDE = 1.03;
/** The yaw that looks at each wall. */
const FACING = { "-x": Math.PI / 2, "-z": 0 } as const;

const { jumpHeight, runSpeed, flight } = SPIRIT_WARRIOR.kit;

function play(f: Fight, yaw: number, steps: number, keys: Partial<SimInput> = {}, aim = AIM): void {
  for (let i = 0; i < steps; i++) gameStep(f, { ...NO_ACTION, aim }, { ...NO_INPUT, ...keys, yaw });
}

/** How far the two middles are apart on the ground plane. */
function flatDistance(f: Fight): number {
  const a = f.sim.state.position;
  const b = f.combat.brute!.position;
  return Math.hypot(a.x - b.x, a.z - b.z);
}

/** His feet beam carried him over a Ninja that stands still and pushed him against the Stage's middle box. */
async function pushedAgainstTheBox(): Promise<Fight> {
  const f = await startFight({
    random: seeded(3),
    brute: { x: 45, z: 45 },
    ninja: { x: 0, z: -8 },
    moves: "combo-knock",
    body: { jumpHeight, runSpeed, flight },
  });
  play(f, 0, 1);
  f.combat.holdEnemy("brute", true);
  f.combat.holdEnemy("ninja", true);
  play(f, 0, 30);
  play(f, 0, 1, { flight: true });
  play(f, 0, 14);
  for (let i = 0; i < 90; i++) gameStep(f, { ...NO_ACTION, aim: AIM, feetBeamPressed: i === 0, feetBeamHeld: true }, NO_INPUT);
  play(f, 0, 20);
  expect(f.sim.state.position.z).toBeLessThan(-8.5);
  return f;
}

/** Low in Flight, his feet beam rammed a Ninja that stands still, 5 m away; he touches it. */
async function rammedTheNinja(yaw: number): Promise<Fight> {
  const ahead = { x: -Math.sin(yaw), y: 0, z: -Math.cos(yaw) };
  const aim = { origin: { x: -ahead.x * 4, y: 2.5, z: -ahead.z * 4 }, direction: ahead };
  const f = await startFight({
    random: seeded(3),
    brute: { x: 45, z: 45 },
    ninja: { x: ahead.x * 5, z: ahead.z * 5 },
    moves: "combo-knock",
    body: { jumpHeight, runSpeed, flight },
  });
  play(f, yaw, 1, {}, aim);
  f.combat.holdEnemy("brute", true);
  f.combat.holdEnemy("ninja", true);
  play(f, yaw, 30, {}, aim);
  play(f, yaw, 1, { flight: true }, aim);
  play(f, yaw, 14, {}, aim);
  play(f, yaw, 20, { down: true }, aim);
  for (let i = 0; i < 90; i++) gameStep(f, { ...NO_ACTION, aim, feetBeamPressed: i === 0, feetBeamHeld: true }, { ...NO_INPUT, yaw });
  play(f, yaw, 20, {}, aim);
  const him = f.sim.state.position;
  const ninja = f.combat.ninja!.position;
  expect(Math.hypot(him.x - ninja.x, him.z - ninja.z)).toBeLessThan(TOUCHING);
  return f;
}

async function facingTheBrute(yaw: number): Promise<Fight> {
  const brute = { x: -Math.sin(yaw) * BRUTE_AWAY, z: -Math.cos(yaw) * BRUTE_AWAY };
  const f = await startFight({ random: seeded(3), brute, moves: "combo-knock", body: { jumpHeight, runSpeed, flight } });
  play(f, yaw, 1);
  return f;
}

function expectTouching(f: Fight): void {
  expect(f.sim.state.inFlight).toBe(true);
  expect(flatDistance(f)).toBeLessThan(TOUCHING);
}

/** He waits in Flight, at the ground or in a low hover, until the Brute has walked up and stands against him. */
async function bruteWalksUp(yaw: number, at: "ground" | "low hover"): Promise<Fight> {
  const f = await facingTheBrute(yaw);
  play(f, yaw, 30);
  play(f, yaw, 1, { flight: true });
  if (at === "low hover") play(f, yaw, 14);
  play(f, yaw, at === "ground" ? 40 : 1, { down: true });
  play(f, yaw, 264);
  expectTouching(f);
  return f;
}

/** He flies into a Brute that stands still, `rise` steps of Space and X above the ground, and presses on. */
async function pressesIntoTheBrute(yaw: number, rise = 0): Promise<Fight> {
  const f = await facingTheBrute(yaw);
  f.combat.holdEnemy("brute", true);
  play(f, yaw, 30);
  play(f, yaw, 1, { flight: true });
  play(f, yaw, 40, { down: true });
  play(f, yaw, rise / 2, { up: true });
  play(f, yaw, rise / 2);
  play(f, yaw, 60, { forward: true });
  expectTouching(f);
  return f;
}

/** He waits low in Flight near the Stage's wall, until the Brute has walked up and stands against him there. */
async function wedgedAtTheWall(side: "-x" | "-z", along: number, seconds: number): Promise<Fight> {
  const spot = (toWall: number) => (side === "-x" ? { x: -toWall, z: along } : { x: along, z: -toWall });
  const body = { start: spot(48.5), jumpHeight, runSpeed, flight };
  const f = await startFight({ random: seeded(3 + seconds), brute: spot(43), moves: "combo-knock", body });
  const yaw = FACING[side];
  play(f, yaw, 5);
  play(f, yaw, 1, { flight: true });
  play(f, yaw, 40, { down: true });
  play(f, yaw, seconds * 60);
  expectTouching(f);
  const { x, z } = f.sim.state.position;
  expect(Math.min(x, z)).toBeLessThan(-49.5);
  return f;
}

const LOOKING_UP = { forward: true, pitch: -0.87 };

/** He flies low at a Pillar between both Enemies; as he starts up, the Brute hops and its body ends up in his. */
async function hoppedInto(): Promise<Fight> {
  const body = { start: { x: 10, z: 12 }, jumpHeight, runSpeed, flight };
  const f = await startFight({ random: seeded(10), brute: { x: 10, z: 18 }, ninja: { x: 10, z: 6 }, moves: "combo-knock", body });
  play(f, 0, 5);
  play(f, 0, 1, { flight: true });
  play(f, 0, 40, { down: true });
  play(f, 0, 7 * 60);
  play(f, 0, 2, LOOKING_UP);
  expect(flatDistance(f)).toBeLessThan(INSIDE);
  return f;
}

/** Found by 1,500 random short fights at the walls: the way past was free by more than the gap, and he hung 20 steps or more. */
const CLOSER_THAN_USUAL = [
  { name: "W with the camera 50 degrees up", seed: 24, start: { x: -20.370461512356997, z: -49.3 }, brute: { x: -20.548632422462106, z: -45.3 }, ninja: { x: -20.032903434708714, z: -46.5424031116534 }, yaw: 2.381800259789452, wait: 150, keys: { forward: true, pitch: -0.87 } },
  { name: "W with the camera 50 degrees up, from the other side", seed: 874, start: { x: 5.983103532344103, z: -49.3 }, brute: { x: 6.197734177112579, z: -45.3 }, ninja: { x: 3.1041277507320046, z: -46.536308645224196 }, yaw: 5.498684224048629, wait: 79, keys: { forward: true, pitch: -0.87 } },
  { name: "W with the camera 50 degrees up, a third spot", seed: 1084, start: { x: 12.493984308093786, z: -49.3 }, brute: { x: 12.899777689948678, z: -45.3 }, ninja: { x: 14.255629573017359, z: -47.170097071165216 }, yaw: 5.234384968159721, wait: 82, keys: { forward: true, pitch: -0.87 } },
  { name: "A", seed: 356, start: { x: -10.07706904783845, z: -49.3 }, brute: { x: -9.800639821216464, z: -45.3 }, ninja: { x: -8.002910077571869, z: -45.572963861236346 }, yaw: 4.057289055241272, wait: 189, keys: { left: true } },
  { name: "W with the camera 50 degrees up, another wall", seed: 1139, start: { x: 49.3, z: 14.199214987456799 }, brute: { x: 45.3, z: 14.559836705215275 }, ninja: { x: 45.19323213510215, z: 16.176261002663523 }, yaw: 3.0718304011411965, wait: 102, keys: { forward: true, pitch: -0.87 } },
];

/** The longest he hangs dead still while he holds the keys for 2 seconds, in steps. */
function longestStill(f: Fight, yaw: number, keys: Partial<SimInput>): number {
  let longest = 0;
  let still = 0;
  for (let i = 0; i < 120; i++) {
    still = moved(f, yaw, keys, 1) < 0.001 ? still + 1 : 0;
    longest = Math.max(longest, still);
  }
  return longest;
}

/** How far the keys take him in `steps` steps. */
function moved(f: Fight, yaw: number, keys: Partial<SimInput>, steps = 40): number {
  const from = f.sim.state.position;
  play(f, yaw, steps, keys);
  const to = f.sim.state.position;
  return Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
}

const CLEARLY_AWAY = 2;

describe("spec 014: an Enemy's body against his never holds him in Flight (criterion 3)", () => {
  it.each<[string, Partial<SimInput>]>([
    ["Space", { up: true }],
    ["Shift and Space", { up: true, fast: true }],
  ])("the Brute walked up to him at the ground: %s lifts him", async (_keys, keys) => {
    const f = await bruteWalksUp(0, "ground");
    expect(moved(f, 0, keys)).toBeGreaterThan(CLEARLY_AWAY);
  });

  it("the Brute walked up to him in a low hover: A takes him away", async () => {
    const f = await bruteWalksUp(2.1, "low hover");
    expect(moved(f, 2.1, { left: true })).toBeGreaterThan(CLEARLY_AWAY);
  });

  it.each<[string, number, number, Partial<SimInput>]>([
    ["Space", 0, 0, { up: true }],
    ["W with the camera 50 degrees up", 0, 0, { forward: true, pitch: -0.87 }],
    ["W and Space", 1.3, 0, { forward: true, up: true }],
    ["W and A", 0.7, 10, { forward: true, left: true }],
    ["W and D", 0.7, 10, { forward: true, right: true }],
  ])("he flew into the Brute: %s takes him away", async (_keys, yaw, rise, keys) => {
    const f = await pressesIntoTheBrute(yaw, rise);
    expect(moved(f, yaw, keys)).toBeGreaterThan(CLEARLY_AWAY);
  });

  it("his feet beam rammed the Ninja: W with the camera 50 degrees up takes him away", async () => {
    const f = await rammedTheNinja(4);
    expect(moved(f, 4, { forward: true, pitch: -0.87 })).toBeGreaterThan(CLEARLY_AWAY);
  });

  it.each<[string, "-x" | "-z", number, number, Partial<SimInput>]>([
    ["Space", "-x", 3, 4, { up: true }],
    ["Space", "-x", -20, 7, { up: true }],
    ["Space", "-z", -20, 4, { up: true }],
    ["Shift and Space", "-x", -20, 7, { up: true, fast: true }],
    ["W with the camera 50 degrees up", "-x", -20, 7, { forward: true, pitch: -0.87 }],
    ["W with the camera 50 degrees up", "-z", -20, 4, { forward: true, pitch: -0.87 }],
  ])("between the wall and the Brute (verify round 2): %s (wall %s, at %d, after %d s)", async (_keys, side, along, seconds, keys) => {
    const f = await wedgedAtTheWall(side, along, seconds);
    expect(longestStill(f, FACING[side], keys)).toBeLessThan(20);
  });

  it.each(CLOSER_THAN_USUAL)("already nearer to a wall than the usual gap (review round 6): $name", async ({ seed, start, brute, ninja, yaw, wait, keys }) => {
    const body = { start, jumpHeight, runSpeed, flight };
    const f = await startFight({ random: seeded(seed), brute, ninja, moves: "combo-knock", body });
    play(f, yaw, 3);
    play(f, yaw, 1, { flight: true });
    play(f, yaw, 30, { down: true });
    play(f, yaw, wait);
    const longest = longestStill(f, yaw, keys);
    expect(f.combat.runOver).toBe(false); // standing still because the run is over would prove nothing
    expect(longest).toBeLessThan(20);
  });

  it("the Brute's hop put its body into his, at a Pillar: W with the camera 50 degrees up still moves him", async () => {
    const f = await hoppedInto();
    expect(longestStill(f, 0, LOOKING_UP)).toBeLessThan(20);
  });

  it.each<[string, Partial<SimInput>]>([
    ["S", { back: true }],
    ["S and X", { back: true, down: true }],
    ["S with the camera 50 degrees up", { back: true, pitch: -0.87 }],
  ])("the Brute's hop put its body into his: %s, into the Brute, takes him no deeper", async (_keys, keys) => {
    const f = await hoppedInto();
    const start = flatDistance(f);
    for (let i = 0; i < 20; i++) {
      play(f, 0, 1, keys);
      expect(flatDistance(f)).toBeGreaterThan(start - 0.001);
    }
  });

  it("nor does a box his feet beam pushed him against: W with the camera 50 degrees up lifts him", async () => {
    const f = await pushedAgainstTheBox();
    expect(moved(f, 0, { forward: true, pitch: -0.87 })).toBeGreaterThan(CLEARLY_AWAY);
  });

  it("W level into the Brute still does not take him through it", async () => {
    const f = await pressesIntoTheBrute(0);
    for (let i = 0; i < 120; i++) {
      play(f, 0, 1, { forward: true });
      expect(flatDistance(f)).toBeGreaterThan(INSIDE);
    }
    expect(f.sim.state.position.z).toBeGreaterThan(f.combat.brute!.position.z);
  });
});

describe("spec 014: pressed into a corner of the Stage in Flight, he stands still there", () => {
  const PRESSED_SECONDS = 5;
  /** All he may travel in that time (metres). Trembling from wall to wall takes him more than twice as far. */
  const STANDS_STILL = 0.2;

  it.each([
    ["-x, -z", -1, -1],
    ["-x, +z", -1, 1],
    ["+x, +z", 1, 1],
    ["+x, -z", 1, -1],
  ])("the corner at %s", async (_corner, x, z) => {
    const sim = await makeSim({ start: { x: x * 47, z: z * 47 }, jumpHeight, runSpeed, flight });
    const into = input({ forward: true, yaw: Math.atan2(-x, -z) + 0.1 });
    run(sim, 0.5);
    sim.step(input({ flight: true, yaw: into.yaw }), FIXED_DT);
    run(sim, 1.5, into);
    let travelled = 0;
    for (let i = 0; i < PRESSED_SECONDS / FIXED_DT; i++) {
      const from = sim.state.position;
      sim.step(into, FIXED_DT);
      const to = sim.state.position;
      travelled += Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
    }
    expect(Math.min(sim.state.position.x * x, sim.state.position.z * z)).toBeGreaterThan(49.5);
    expect(travelled).toBeLessThan(STANDS_STILL);
  });
});
