/**
 * Spec 014 criterion 3: the keys move him in Flight, also while an Enemy's body touches his (verify round 1). The scenes are
 * played in the real fight until the Brute stands against him; there the engine once counted a move along him as a move into him.
 */
import { describe, expect, it } from "vitest";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import { NO_ACTION } from "../src/sim/combat";
import type { Vec3 } from "../src/sim/camera";
import { NO_INPUT, type SimInput } from "../src/sim/input";

import { gameStep, seeded, startFight, type Fight } from "./fightSetup";

const AIM = { origin: { x: 0, y: 2.5, z: 4 }, direction: { x: 0, y: 0, z: -1 } };
const BRUTE_AWAY = 6;
/** The two bodies touch when their middles are this near on the ground plane, with a hair to spare (metres). */
const TOUCHING = 1.06;

interface Scene {
  readonly yaw: number;
  /** How he comes to be there: X to the ground, or a low hover. */
  readonly low: "at the ground" | "hovering low";
  /** What he holds while the Brute comes. */
  readonly meanwhile?: Partial<SimInput>;
}

const { jumpHeight, runSpeed, flight } = SPIRIT_WARRIOR.kit;

function play(f: Fight, yaw: number, steps: number, keys: Partial<SimInput> = {}): void {
  for (let i = 0; i < steps; i++) gameStep(f, { ...NO_ACTION, aim: AIM }, { ...NO_INPUT, ...keys, yaw });
}

const flatDistance = (a: Vec3, b: Vec3): number => Math.hypot(a.x - b.x, a.z - b.z);

/** In Flight, with the Brute's body against his. */
async function besideTheBrute({ yaw, low, meanwhile = {} }: Scene): Promise<Fight> {
  const brute = { x: -Math.sin(yaw) * BRUTE_AWAY, z: -Math.cos(yaw) * BRUTE_AWAY };
  const f = await startFight({ random: seeded(3), brute, moves: "combo-knock", body: { jumpHeight, runSpeed, flight } });
  play(f, yaw, 31);
  play(f, yaw, 1, { flight: true });
  if (low === "at the ground") play(f, yaw, 40, { down: true });
  else {
    play(f, yaw, 14);
    play(f, yaw, 1, { down: true });
  }
  play(f, yaw, 264, meanwhile);
  expect(f.sim.state.inFlight).toBe(true);
  expect(flatDistance(f.sim.state.position, f.combat.brute!.position)).toBeLessThan(TOUCHING);
  return f;
}

/** How far the keys take him in 40 steps. */
function moved(f: Fight, yaw: number, keys: Partial<SimInput>): number {
  const from = f.sim.state.position;
  play(f, yaw, 40, keys);
  const to = f.sim.state.position;
  return Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
}

const LOW: Scene = { yaw: 0, low: "at the ground" };
const RAMS: Scene = { yaw: 0, low: "at the ground", meanwhile: { forward: true } };
const HOVERS: Scene = { yaw: 2.1, low: "hovering low" };

describe("spec 014: an Enemy's body against his never holds him in Flight (criterion 3)", () => {
  it.each<[string, Scene, Partial<SimInput>]>([
    ["Space, the Brute came to him", LOW, { up: true }],
    ["Shift and Space", LOW, { up: true, fast: true }],
    ["Space, he flew into the Brute", RAMS, { up: true }],
    ["W with the camera 50 degrees up", RAMS, { forward: true, pitch: -0.87 }],
    ["Space and A", RAMS, { up: true, left: true }],
    ["A, hovering low", HOVERS, { left: true }],
  ])("%s: he gets away", async (_what, scene, keys) => {
    const f = await besideTheBrute(scene);
    expect(moved(f, scene.yaw, keys)).toBeGreaterThan(2);
  });

  it("W level into the Brute still does not take him through it", async () => {
    const f = await besideTheBrute(RAMS);
    let beside = 0;
    for (let i = 0; i < 120; i++) {
      play(f, 0, 1, { forward: true });
      const { position } = f.combat.brute!;
      if (Math.abs(position.y - f.sim.state.position.y) > 0.7) continue;
      beside += 1;
      expect(flatDistance(f.sim.state.position, position)).toBeGreaterThan(1.03);
    }
    expect(beside).toBeGreaterThan(60);
  });
});
