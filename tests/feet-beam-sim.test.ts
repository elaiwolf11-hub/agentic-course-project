/** Spec 007c v3 reading 3 and 4: the feet beam's push in the physics: speed set, no gravity, keys dropped, jumps kept. */
import { describe, expect, it } from "vitest";
import { FIXED_DT } from "../src/sim/config";
import { SPIRIT_WARRIOR } from "../src/sim/characters";
import type { Simulation, Vec3 } from "../src/sim/simulation";
import { horizontalSpeed, input, makeSim, run } from "./helpers";

async function sim(): Promise<Simulation> {
  const s = await makeSim({ jumpHeight: SPIRIT_WARRIOR.kit.jumpHeight, runSpeed: SPIRIT_WARRIOR.kit.runSpeed });
  run(s, 0.2, input());
  return s;
}

/** Pushes every step for `seconds`, as Combat does while the beam fires. */
function pushFor(s: Simulation, velocity: Vec3, seconds: number, keys = input()): void {
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    s.thrust(velocity);
    s.step(keys, FIXED_DT);
  }
}

describe("the feet beam push in the physics", () => {
  it("moves the Character at the push velocity with no gravity, whatever keys are held", async () => {
    const s = await sim();
    pushFor(s, { x: 0, y: 2, z: 10 }, 0.2);
    const start = s.state.position;
    pushFor(s, { x: 0, y: 0, z: 10 }, 0.5, input({ left: true, jump: true, dash: true }));
    expect(s.state.position.z - start.z).toBeCloseTo(5, 1);
    expect(s.state.position.y).toBeCloseTo(start.y, 3);
    expect(Math.abs(s.state.position.x - start.x)).toBeLessThan(1e-6);
    expect(s.state.dashing).toBe(false);
  });

  it("falls with gravity once the pushes stop, and the move keys steer again", async () => {
    const s = await sim();
    pushFor(s, { x: 0, y: 10, z: 0 }, 0.2);
    run(s, 0.3, input({ back: true }));
    expect(s.state.velocity.y).toBeLessThan(10);
    expect(horizontalSpeed(s)).toBeGreaterThan(1);
  });

  it("leaves the double jump unused, so it works after a push from the ground", async () => {
    const s = await sim();
    pushFor(s, { x: 0, y: 8, z: 0 }, 0.3);
    run(s, 0.3, input());
    const before = s.state.velocity.y;
    s.step(input({ jump: true }), FIXED_DT);
    expect(s.state.velocity.y).toBeGreaterThan(before + 5);
  });

  it("counts every throw from a hit, so Combat can tell a hit ended the push", async () => {
    const s = await sim();
    const before = s.throws;
    s.knockback({ x: 5, y: 3, z: 0 });
    expect(s.throws).toBe(before + 1);
  });

  it("a hit's throw replaces the push: gravity acts again", async () => {
    const s = await sim();
    s.thrust({ x: 0, y: 0, z: 10 });
    s.knockback({ x: 0, y: 5, z: -5 });
    s.step(input(), FIXED_DT);
    expect(s.state.velocity.y).toBeLessThan(5);
  });
});
