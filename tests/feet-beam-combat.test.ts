/** Spec 007c v3 in the fight: holding Ctrl + Space pushes Spirit Warrior, drains ki and hurts the Enemies the beam touches. */
import { describe, expect, it } from "vitest";
import { BODY_HEIGHT, FIXED_DT } from "../src/sim/config";
import { Combat, NO_ACTION, type CombatEvents, type CombatInput } from "../src/sim/combat";
import { BRUTE } from "../src/sim/enemies/bruteTuning";
import { randomSpawnPoint } from "../src/sim/enemies/spawn";
import { SPIRIT_WARRIOR, type MoveSet } from "../src/sim/characters";
import type { Vec2 } from "../src/sim/movement";
import { NO_INPUT, type SimInput } from "../src/sim/input";
import type { Simulation } from "../src/sim/simulation";
import { getMoveStats, getSpiritStats } from "../src/sim/spiritConfig";
import { bodyHitDamage } from "../src/sim/bodyHit";
import { CAMERA_MIN_PITCH, placeCamera } from "../src/sim/camera";
import { STAGE_HALF_SIZE } from "../src/sim/config";
import { input, makeSim } from "./helpers";

const SPIRIT_STATS = getSpiritStats();
const FEET_BEAM_STATS = getMoveStats("feetBeam");
const BODY_HIT_STATS = getMoveStats("bodyHit");

/** The camera looks along +z, level. */
const AIM_PLUS_Z = { origin: { x: 0, y: 2.5, z: -4 }, direction: { x: 0, y: 0, z: 1 } };
/** The camera looks along +z and up at 45 degrees. */
const AIM_UP = { ...AIM_PLUS_Z, direction: { x: 0, y: Math.SQRT1_2, z: Math.SQRT1_2 } };
const PRESS: Partial<CombatInput> = { feetBeamPressed: true, feetBeamHeld: true };
const HOLD: Partial<CombatInput> = { feetBeamHeld: true };

interface Fight {
  readonly sim: Simulation;
  readonly combat: Combat;
}

async function fight(spot: Vec2, moves?: MoveSet, withNinja = false): Promise<Fight> {
  const sim = await makeSim(moves ? { jumpHeight: SPIRIT_WARRIOR.kit.jumpHeight, runSpeed: SPIRIT_WARRIOR.kit.runSpeed } : undefined);
  let first = true;
  const combat = new Combat(sim, {
    random: () => 0.5,
    moves,
    withNinja,
    pickSpawn: (r, player) => {
      if (!first) return randomSpawnPoint(r, player);
      first = false;
      return spot;
    },
  });
  act({ sim, combat });
  combat.holdEnemy("brute", true);
  for (let i = 0; i < 12; i++) act({ sim, combat });
  return { sim, combat };
}

function act(f: Fight, action: Partial<CombatInput> = {}, move: SimInput = NO_INPUT): CombatEvents {
  f.sim.step(move, FIXED_DT);
  return f.combat.step({ ...NO_ACTION, aim: AIM_PLUS_Z, ...action }, FIXED_DT);
}

function actFor(f: Fight, seconds: number, action: Partial<CombatInput> = {}, move: SimInput = NO_INPUT): CombatEvents[] {
  const all: CombatEvents[] = [];
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) all.push(act(f, action, move));
  return all;
}

const feetHeight = (f: Fight): number => f.sim.state.position.y - BODY_HEIGHT / 2;
const ki = (f: Fight): number => f.combat.ki?.ki ?? -1;
const FAR: Vec2 = { x: 30, z: -30 };

describe("the feet beam push (criteria 2 and 3)", () => {
  it("in the game's step order, the run's sideways speed does not carry into the push (verify 2, L4-NO-CARRY)", async () => {
    const f = await fight(FAR, "combo-knock");
    f.sim.place(20, 15, 0);
    const strafe = input({ right: true });
    actFor(f, 0.5, {}, strafe);
    expect(f.sim.state.velocity.x).toBeGreaterThan(10);
    const startX = f.sim.state.position.x;
    const { x, y, z } = f.sim.state.position;
    const aim = { origin: { x, y: y + 1.5, z: z - 4 }, direction: AIM_PLUS_Z.direction };
    // main.ts: the move keys for the step pass through Combat.beforeStep before the Simulation steps.
    for (let i = 0; i < 12; i++) {
      const action = { ...NO_ACTION, aim, ...(i === 0 ? PRESS : HOLD) };
      f.sim.step(f.combat.beforeStep(strafe, action), FIXED_DT);
      f.combat.step(action, FIXED_DT);
    }
    expect(Math.abs(f.sim.state.position.x - startX)).toBeLessThan(0.05);
  });

  it("the move keys pass through unchanged on steps that start no beam", async () => {
    const f = await fight(FAR, "combo-knock");
    const strafe = input({ right: true });
    const velocity = f.sim.state.velocity;
    expect(f.combat.beforeStep(strafe, { ...NO_ACTION, ...HOLD })).toEqual(strafe);
    f.combat.setKi(0);
    expect(f.combat.beforeStep(strafe, { ...NO_ACTION, ...PRESS })).toEqual(strafe);
    expect(f.sim.state.velocity).toEqual(velocity);
  });

  it("held from the ground, pushes Spirit Warrior up and along the aim while ki drops steadily", async () => {
    const f = await fight(FAR, "combo-knock");
    const start = f.sim.state.position;
    act(f, { ...PRESS, aim: AIM_UP });
    actFor(f, 0.5 - FIXED_DT, { ...HOLD, aim: AIM_UP });
    expect(feetHeight(f)).toBeGreaterThan(3);
    expect(f.sim.state.position.z - start.z).toBeGreaterThan(3);
    expect(Math.abs(f.sim.state.position.x - start.x)).toBeLessThan(0.05);
    expect(ki(f)).toBeCloseTo(SPIRIT_STATS.kiMax - FEET_BEAM_STATS.drain * 0.5, 0);
  });

  it("level aim from the ground still leaves the ground, then flies on with no gravity while it fires", async () => {
    const f = await fight(FAR, "combo-knock");
    const start = f.sim.state.position;
    act(f, PRESS);
    actFor(f, 0.3, HOLD);
    expect(feetHeight(f)).toBeGreaterThan(0.05);
    const speed = (): number => Math.hypot(f.sim.state.velocity.x, f.sim.state.velocity.y, f.sim.state.velocity.z);
    const climb = f.sim.state.velocity.y / speed();
    const before = speed();
    actFor(f, 0.3, HOLD);
    expect(climb).toBeGreaterThanOrEqual(0);
    // Spec 007d v2: the push now builds speed while held, so the climb keeps its share of a growing speed (no gravity).
    expect(f.sim.state.velocity.y / speed()).toBeCloseTo(climb, 3);
    expect(speed()).toBeGreaterThan(before);
    expect(f.sim.state.position.z - start.z).toBeGreaterThan(5);
  });

  it("letting go stops it: Spirit Warrior falls and ki stops dropping", async () => {
    const f = await fight(FAR, "combo-knock");
    act(f, { ...PRESS, aim: AIM_UP });
    actFor(f, 0.3, { ...HOLD, aim: AIM_UP });
    const kiAtStop = ki(f);
    const heightAtStop = feetHeight(f);
    const events = actFor(f, 0.8);
    expect(events.some((e) => e.feetBeam !== undefined)).toBe(false);
    expect(f.sim.state.velocity.y).toBeLessThan(0);
    expect(feetHeight(f)).toBeGreaterThan(heightAtStop); // it coasts up, then falls as after a jump
    expect(ki(f)).toBeGreaterThanOrEqual(kiAtStop);
  });

  it("after letting go its flat speed carries on like a thrown body until it lands or a move key steers (W1, W3)", async () => {
    const f = await fight(FAR, "combo-knock");
    act(f, { ...PRESS, aim: AIM_UP });
    actFor(f, 0.3, { ...HOLD, aim: AIM_UP });
    const flatAtStop = Math.hypot(f.sim.state.velocity.x, f.sim.state.velocity.z);
    actFor(f, 0.3);
    expect(f.sim.state.grounded).toBe(false);
    expect(Math.hypot(f.sim.state.velocity.x, f.sim.state.velocity.z)).toBeCloseTo(flatAtStop, 3);
    actFor(f, 0.3, {}, input({ back: true, yaw: Math.PI }));
    expect(f.sim.state.velocity.z).toBeLessThan(flatAtStop / 2); // a held key steers as after a jump
  });

  it("held on from full ki runs out and stops by itself; holding on does not restart it", async () => {
    const f = await fight(FAR, "combo-knock");
    act(f, PRESS);
    actFor(f, SPIRIT_STATS.kiMax / FEET_BEAM_STATS.drain + 0.1, HOLD);
    expect(ki(f)).toBeLessThan(1);
    const after = actFor(f, 1, HOLD);
    expect(after.some((e) => e.feetBeam !== undefined)).toBe(false);
  });

  it("with no ki, Ctrl + Space does nothing", async () => {
    const f = await fight(FAR, "combo-knock");
    f.combat.setKi(0);
    const start = f.sim.state.position;
    const events = actFor(f, 0.3, PRESS);
    expect(events.some((e) => e.feetBeam !== undefined)).toBe(false);
    expect(f.sim.state.position.y).toBeCloseTo(start.y, 3);
  });

  it("does nothing while charging (criterion 5)", async () => {
    const f = await fight(FAR, "combo-knock");
    actFor(f, 0.5, { charge: true });
    expect(f.combat.ki?.charging).toBe(true);
    const events = actFor(f, 0.2, { charge: true, ...PRESS });
    expect(events.some((e) => e.feetBeam !== undefined)).toBe(false);
    expect(feetHeight(f)).toBeLessThan(0.05);
  });

  it("a hit's throw ends it; holding on does not restart it, a new press does (criterion 4)", async () => {
    const f = await fight(FAR, "combo-knock");
    act(f, { ...PRESS, aim: AIM_UP });
    actFor(f, 0.2, { ...HOLD, aim: AIM_UP });
    f.sim.knockback({ x: 4, y: 2, z: 0 }); // as an Enemy's hit throws it
    const held = actFor(f, 0.5, { ...HOLD, aim: AIM_UP });
    expect(held.some((e) => e.feetBeam !== undefined)).toBe(false);
    expect(act(f, { ...PRESS, aim: AIM_UP }).feetBeam).toBeDefined();
  });

  it("the move keys do not steer during the push (criterion 4)", async () => {
    const f = await fight(FAR, "combo-knock");
    const start = f.sim.state.position;
    act(f, PRESS);
    actFor(f, 0.4, HOLD, input({ left: true, dash: true, yaw: 0 }));
    expect(Math.abs(f.sim.state.position.x - start.x)).toBeLessThan(0.05);
    expect(f.sim.state.dashing).toBe(false);
  });
});

describe("the beam hurts the Enemies it touches (criterion 8)", () => {
  it("a Brute behind a level flight loses HP a little at a time, while the beam still reaches it", async () => {
    const f = await fight({ x: 0, z: -2 }, "combo-knock");
    f.combat.placeCharacter(0, 0, 1.2);
    // The camera sits above the Brute, so the aim line passes over it.
    const aim = { ...AIM_PLUS_Z, origin: { x: 0, y: 5, z: -4 } };
    const events = [act(f, { ...PRESS, aim }), ...actFor(f, 0.6, { ...HOLD, aim })];
    const hitSteps = events.filter((e) => (e.feetBeam?.hits ?? 0) > 0).length;
    const lost = BRUTE.maxHp - (f.combat.brute?.hp ?? BRUTE.maxHp);
    expect(hitSteps).toBeGreaterThanOrEqual(2);
    expect(lost).toBe(hitSteps * FEET_BEAM_STATS.damage);
    expect(lost).toBeLessThan(BRUTE.maxHp / 4);
  });

  it("passes through: a Brute and the Ninja on one line both lose HP", async () => {
    const f = await fight({ x: 0, z: -2 }, "combo-knock", true);
    expect(f.combat.placeEnemy("ninja", { x: 0, z: -4.5 }, 0)).toBe(true);
    f.combat.holdEnemy("ninja", true);
    f.combat.placeCharacter(0, 0, 1.2);
    const ninjaHp = f.combat.ninja?.hp ?? 0;
    const aim = { ...AIM_PLUS_Z, origin: { x: 0, y: 5, z: -4 } };
    act(f, { ...PRESS, aim });
    expect(f.combat.brute?.hp).toBeLessThan(BRUTE.maxHp);
    expect(f.combat.ninja?.hp ?? 0).toBeLessThan(ninjaHp);
  });

  it("a Brute off to the side loses nothing", async () => {
    const f = await fight({ x: 6, z: -6 }, "combo-knock");
    f.combat.placeCharacter(0, 0, 1.2);
    act(f, PRESS);
    actFor(f, 0.3, HOLD);
    expect(f.combat.brute?.hp).toBe(BRUTE.maxHp);
  });
});

describe("the Test Character (criterion 7)", () => {
  it("Ctrl + Space does nothing", async () => {
    const f = await fight(FAR);
    const start = f.sim.state.position;
    const events = actFor(f, 0.5, PRESS);
    expect(events.some((e) => e.feetBeam !== undefined)).toBe(false);
    expect(f.sim.state.position.y).toBeCloseTo(start.y, 3);
    expect(f.sim.state.position.z).toBeCloseTo(start.z, 3);
  });
});

/** The game's own camera looking along -z (yaw 0) at a pitch (radians; 0.35 is the start), placed from the Character now. */
function cameraAim(f: Fight, pitch = 0.35): CombatInput["aim"] {
  const { position, lookAt } = placeCamera(f.sim, 0, pitch);
  const d = { x: lookAt.x - position.x, y: lookAt.y - position.y, z: lookAt.z - position.z };
  const length = Math.hypot(d.x, d.y, d.z);
  return { origin: position, direction: { x: d.x / length, y: d.y / length, z: d.z / length } };
}

function beamFor(f: Fight, seconds: number, pitch?: number): CombatEvents[] {
  const all = [act(f, { ...PRESS, aim: cameraAim(f, pitch) })];
  for (let i = 1; i < Math.round(seconds / FIXED_DT); i++) all.push(act(f, { ...HOLD, aim: cameraAim(f, pitch) }));
  return all;
}

describe("the feet beam with the game's camera (D1, D2, W10)", () => {
  it("a Brute between the camera and Spirit Warrior does not take the aim: the push goes ahead and the beam hurts it", async () => {
    const f = await fight(FAR, "combo-knock");
    f.sim.place(0, 0, 0);
    expect(f.combat.placeEnemy("brute", { x: 0, z: 1.5 }, 0)).toBe(true);
    f.combat.holdEnemy("brute", true);
    act(f);
    const hp = f.combat.brute!.hp;
    beamFor(f, 0.8, 0); // a level camera: its line of sight runs through the Brute first
    expect(f.sim.state.position.z).toBeLessThan(-5);
    expect(f.combat.brute!.hp).toBeLessThan(hp);
  });

  it("held against the Stage wall it stays pressed there and keeps hurting a Brute on the beam to the end", async () => {
    const g = await fight(FAR, "combo-knock");
    g.sim.place(0, -STAGE_HALF_SIZE + 1.5, 0);
    expect(g.combat.placeEnemy("brute", { x: 0, z: -STAGE_HALF_SIZE + 4 }, 0)).toBe(true);
    g.combat.holdEnemy("brute", true);
    act(g);
    const hp = g.combat.brute!.hp;
    const hpTimes: number[] = [];
    const events = beamFor(g, 0.3);
    const pressedHeight = feetHeight(g); // it reached the wall along the aim
    events.push(...beamFor(g, 0.9).slice(1));
    events.forEach((e, i) => {
      if ((e.feetBeam?.hits ?? 0) > 0) hpTimes.push(i * FIXED_DT);
    });
    expect(Math.abs(feetHeight(g) - pressedHeight)).toBeLessThan(0.1);
    expect(g.sim.state.position.z).toBeLessThan(-STAGE_HALF_SIZE + 1);
    expect(hpTimes.length).toBeGreaterThanOrEqual(5);
    expect(hpTimes[hpTimes.length - 1]).toBeGreaterThan(1.2 - 0.25);
    expect(g.combat.brute!.hp).toBeLessThan(hp);
  });
});

describe("the feet beam with the camera looking up as far as it goes (verify 1 ruling V1)", () => {
  it("climbs steeply in the open: more up than forward", async () => {
    const f = await fight(FAR, "combo-knock");
    f.sim.place(0, 0, 0);
    act(f);
    const start = { ...f.sim.state.position };
    beamFor(f, 0.5, CAMERA_MIN_PITCH);
    const p = f.sim.state.position;
    const rise = p.y - start.y;
    const flat = Math.hypot(p.x - start.x, p.z - start.z);
    expect(rise).toBeGreaterThan(3);
    expect(rise).toBeGreaterThan(flat);
  });

  it("keeps the camera above the ground and looking at least 55 degrees up", async () => {
    const f = await fight(FAR, "combo-knock");
    f.sim.place(0, 0, 0);
    act(f);
    const { position } = placeCamera(f.sim, 0, CAMERA_MIN_PITCH);
    const aim = cameraAim(f, CAMERA_MIN_PITCH);
    expect(position.y).toBeGreaterThan(0.1);
    expect(Math.asin(aim.direction.y)).toBeGreaterThan((55 * Math.PI) / 180);
  });
});

/** What a long run-up body hit did: Spirit Warrior's speed at the hit, the HP lost, the throw, and the stun after it. */
interface RunUp {
  readonly speedAtHit: number;
  readonly lost: number;
  readonly thrown: number;
  readonly stunnedWhereItStops: boolean;
}

/**
 * Spec 007d criteria 1 and 6: Spirit Warrior just off the ground pushes level for about 1 s along -z at a Brute 18 m
 * ahead, aimed at the Brute's middle (a square hit), and lets go on the hit. The lane holds nothing else for 35 m.
 * A `free` Brute is held only until Spirit Warrior is 4 m away, so it neither walks off nor lands a blow first.
 */
async function longRunUp(free: boolean): Promise<RunUp> {
  const lane = { x: 45, z: 21 };
  const f = await fight(FAR, "combo-knock");
  f.sim.place(lane.x, lane.z, 0);
  expect(f.combat.placeEnemy("brute", { x: lane.x, z: lane.z - 18 }, 0)).toBe(true);
  f.combat.holdEnemy("brute", true);
  act(f);
  f.sim.place(lane.x, lane.z, 0.1);
  const brute = (): NonNullable<Fight["combat"]["brute"]> => f.combat.brute!;
  const aim = (): CombatInput["aim"] => ({ origin: { ...f.sim.state.position, y: 1.45, z: f.sim.state.position.z + 4 }, direction: { x: 0, y: 0, z: -1 } });
  const hp = brute().hp;
  let speedAtHit = 0;
  let start = { ...brute().position };
  for (let i = 0; i < 120 && speedAtHit === 0; i++) {
    if (free && Math.hypot(brute().position.z - f.sim.state.position.z) < 4) f.combat.holdEnemy("brute", false);
    start = { ...brute().position };
    const events = act(f, { ...(i === 0 ? PRESS : HOLD), aim: aim() });
    const v = f.sim.state.velocity;
    if (events.bodyHitAt !== undefined) speedAtHit = Math.hypot(v.x, v.y, v.z);
  }
  expect(speedAtHit).toBeGreaterThan(0);
  const lost = hp - brute().hp;
  for (let i = 0; i < 180 && brute().knocked; i++) act(f);
  expect(brute().knocked).toBe(false);
  act(f); // the stun is set on the step after the knock ends (Combat looks before the Brute steps)
  const stoppedAt = brute().position;
  const thrown = Math.hypot(stoppedAt.x - start.x, stoppedAt.z - start.z);
  let stunned = brute().stunned === true;
  actFor(f, 0.4);
  stunned = stunned && brute().stunned === true && Math.hypot(brute().position.x - stoppedAt.x, brute().position.z - stoppedAt.z) < 0.05;
  return { speedAtHit, lost, thrown, stunnedWhereItStops: stunned };
}

describe("the body hit during the feet beam (spec 007c v6 behaviour 5, reading 14; spec 007d)", () => {
  /** A lane with nothing in it for 30 m along -z, so a thrown Enemy flies free. */
  const LANE = { x: 45, z: 15 };

  async function bruteAt(x: number, z: number): Promise<Fight> {
    const f = await fight(FAR, "combo-knock");
    f.sim.place(LANE.x, LANE.z, 0);
    expect(f.combat.placeEnemy("brute", { x: LANE.x + x, z: LANE.z + z }, 0)).toBe(true);
    f.combat.holdEnemy("brute", true);
    act(f);
    return f;
  }

  it("a short hop into a Brute in front: it loses HP by the speed at the hit, less than a long run-up, and is stunned after it lands (007d)", async () => {
    const f = await bruteAt(0, -4);
    const hp = f.combat.brute!.hp;
    const start = { ...f.combat.brute!.position };
    const events = beamFor(f, 0.6);
    expect(hp - f.combat.brute!.hp).toBeGreaterThanOrEqual(bodyHitDamage(FEET_BEAM_STATS.startSpeed));
    expect(hp - f.combat.brute!.hp).toBeLessThan(BODY_HIT_STATS.damage);
    expect(events[events.length - 1].feetBeam).toBeDefined(); // Spirit Warrior keeps flying (R2 A)
    let landedStunned = false;
    for (let i = 0; i < 240; i++) {
      act(f);
      if (!f.combat.brute!.knocked && f.combat.brute!.stunned) landedStunned = true;
    }
    const thrown = Math.hypot(f.combat.brute!.position.x - start.x, f.combat.brute!.position.z - start.z);
    expect(thrown).toBeGreaterThan(3);
    expect(landedStunned).toBe(true);
  });

  it("a long run-up into a Brute, aimed at its middle: it loses more than 25 HP and stops more than 12 m away (007d criteria 1 and 6)", async () => {
    const f = await longRunUp(false);
    expect(f.lost).toBeGreaterThan(BODY_HIT_STATS.damage);
    expect(f.lost).toBe(bodyHitDamage(f.speedAtHit));
    expect(f.speedAtHit).toBeGreaterThan(BODY_HIT_STATS.referenceSpeed);
    expect(f.thrown).toBeGreaterThan(12);
    expect(f.thrown).toBeLessThan(BODY_HIT_STATS.distance * (f.speedAtHit / BODY_HIT_STATS.referenceSpeed) + 0.5);
    expect(f.stunnedWhereItStops).toBe(true);
  });

  const bodyHits = (events: readonly CombatEvents[]): number => events.filter((e) => e.bodyHitAt !== undefined).length;

  it("hits once per press: one body hit, not one per step", async () => {
    const f = await bruteAt(0, -4);
    expect(bodyHits([...beamFor(f, 0.6), ...actFor(f, 1)])).toBe(1);
  });

  it("a Brute touched on its side just ahead takes a glancing hit: thrown to the other side, and short (007d behaviour 2, criterion 2)", async () => {
    const f = await bruteAt(1.1, -0.3);
    const start = { ...f.combat.brute!.position };
    expect(bodyHits([...beamFor(f, 0.4), ...actFor(f, 1.5)])).toBe(1);
    const moved = { x: f.combat.brute!.position.x - start.x, z: f.combat.brute!.position.z - start.z };
    expect(moved.x).toBeGreaterThan(1);
    expect(Math.hypot(moved.x, moved.z)).toBeLessThan(BODY_HIT_STATS.distance * (FEET_BEAM_STATS.startSpeed / BODY_HIT_STATS.referenceSpeed));
  });

  it("a Brute the flight passes by, its body beyond reach, takes no body hit (007d criterion 7)", async () => {
    const f = await bruteAt(1.6, -0.3);
    expect(bodyHits([...beamFor(f, 0.4), ...actFor(f, 1)])).toBe(0);
    expect(f.combat.brute!.knocked).toBe(false);
  });

  it("a Brute met after the beam stopped takes no body hit", async () => {
    const f = await bruteAt(0, -6);
    expect(bodyHits([...beamFor(f, 0.1), ...actFor(f, 0.5)])).toBe(0);
    expect(f.combat.brute!.knocked).toBe(false);
  });

  it("a new press starts the push again from the press speed (007d reading 7)", async () => {
    const f = await bruteAt(0, -30);
    const speed = (): number => Math.hypot(f.sim.state.velocity.x, f.sim.state.velocity.y, f.sim.state.velocity.z);
    beamFor(f, 1);
    const held = speed();
    act(f);
    act(f, { ...PRESS, aim: cameraAim(f) });
    expect(held).toBeGreaterThan(FEET_BEAM_STATS.startSpeed + 10);
    expect(speed()).toBeCloseTo(FEET_BEAM_STATS.startSpeed, 0);
  });

  it("flying into a Ninja in front hits it the same way", async () => {
    const f = await fight(FAR, "combo-knock", true);
    f.sim.place(LANE.x, LANE.z, 0);
    expect(f.combat.placeEnemy("ninja", { x: LANE.x, z: LANE.z - 4 }, 0)).toBe(true);
    f.combat.holdEnemy("ninja", true);
    act(f);
    const hp = f.combat.ninja!.hp;
    beamFor(f, 0.6);
    expect(hp - f.combat.ninja!.hp).toBeGreaterThanOrEqual(bodyHitDamage(FEET_BEAM_STATS.startSpeed)); // 007d: by the speed
    expect(f.combat.ninja!.knocked).toBe(true);
  });
});

describe("the clash during the feet beam (spec 007c v8, N2 C: whoever lands first wins, and it shows)", () => {
  const LANE = { x: 45, z: 15 };

  async function bruteAt(z: number, held: boolean): Promise<Fight> {
    const f = await fight(FAR, "combo-knock");
    f.sim.place(LANE.x, LANE.z, 0);
    expect(f.combat.placeEnemy("brute", { x: LANE.x, z: LANE.z + z }, 0)).toBe(true);
    f.combat.holdEnemy("brute", held);
    act(f);
    return f;
  }

  it("the body hit shows where it landed, once", async () => {
    const f = await bruteAt(-4, true);
    const shown = beamFor(f, 0.6).filter((e) => e.bodyHitAt !== undefined);
    expect(shown).toHaveLength(1);
    const at = shown[0].bodyHitAt!;
    expect(Math.hypot(at.x - LANE.x, at.z - (LANE.z - 4))).toBeLessThan(2);
  });

  it("Spirit Warrior landing first wins: the Brute it hit lands no blow back while thrown and stunned", async () => {
    const f = await bruteAt(-3, false);
    const hp = f.combat.health.hp;
    const events = beamFor(f, 0.5);
    expect(events.some((e) => e.bodyHitAt !== undefined)).toBe(true);
    actFor(f, 0.6);
    expect(f.combat.health.hp).toBe(hp);
  });

  it("a free Brute is thrown as far as a held one and stands stunned where it stops (verify 3, BH2; spec v10 P1)", async () => {
    const held = await longRunUp(false);
    const free = await longRunUp(true);
    expect(free.thrown).toBeGreaterThan(12);
    expect(free.thrown).toBeCloseTo(held.thrown * (free.speedAtHit / held.speedAtHit), 0);
    expect(free.stunnedWhereItStops).toBe(true);
  });

  it("held through the hit: a Brute Spirit Warrior still shoves after it lands stays stunned until it really stops (007d ruling D13, verify 1 C7-STUN)", async () => {
    const f = await fight(FAR, "combo-knock");
    f.sim.place(45, 21, 0);
    expect(f.combat.placeEnemy("brute", { x: 45, z: 3 }, 0)).toBe(true);
    f.combat.holdEnemy("brute", true);
    act(f);
    f.sim.place(45, 21, 0.1);
    const brute = (): NonNullable<Fight["combat"]["brute"]> => f.combat.brute!;
    const aim = (): CombatInput["aim"] => ({ origin: { ...f.sim.state.position, y: 1.45, z: f.sim.state.position.z + 4 }, direction: { x: 0, y: 0, z: -1 } });
    const steps: { z: number; x: number; knocked: boolean; stunned: boolean; hit: boolean }[] = [];
    for (let i = 0; i < 220; i++) {
      if (Math.abs(brute().position.z - f.sim.state.position.z) < 4) f.combat.holdEnemy("brute", false);
      const events = act(f, i === 0 ? { ...PRESS, aim: aim() } : i < 150 ? { ...HOLD, aim: aim() } : {});
      const p = brute().position;
      steps.push({ x: p.x, z: p.z, knocked: brute().knocked === true, stunned: brute().stunned === true, hit: events.bodyHitAt !== undefined });
    }
    const hit = steps.findIndex((s) => s.hit);
    const knockEnd = steps.findIndex((s, i) => i > hit && !s.knocked);
    const moved = (i: number): boolean => Math.hypot(steps[i].x - steps[i - 1].x, steps[i].z - steps[i - 1].z) > 1e-3;
    // A move while it was stunned is a shove (it cannot move on its own); its own walk after the stun does not count.
    const lastShove = steps.reduce((last, _s, i) => (i > knockEnd + 1 && steps[i - 1].stunned && moved(i) ? i : last), -1);
    expect(hit).toBeGreaterThan(0);
    expect(lastShove).toBeGreaterThan(knockEnd + 1); // the scene: Spirit Warrior shoves it after its knock ended
    const stunWindow = steps.slice(knockEnd + 1, lastShove + Math.round(0.4 / FIXED_DT));
    expect(stunWindow.every((s) => s.stunned)).toBe(true);
  });

  it("an Enemy landing first wins: the hit ends the beam, and it shows on Spirit Warrior", async () => {
    const f = await bruteAt(-20, true);
    beamFor(f, 0.2);
    f.sim.knockback({ x: 0, y: 4, z: 6 });
    const events = actFor(f, 0.1, HOLD);
    expect(events[0].feetBeam).toBeUndefined();
    const shown = events.filter((e) => e.beamBrokenAt !== undefined);
    expect(shown).toHaveLength(1);
    const at = shown[0].beamBrokenAt!;
    expect(Math.hypot(at.x - f.sim.state.position.x, at.z - f.sim.state.position.z)).toBeLessThan(1.5);
  });
});
