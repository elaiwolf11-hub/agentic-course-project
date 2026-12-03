import { describe, expect, it } from "vitest";
import { ninjaDebugLines } from "../src/sim/combatReadout";
import type { NinjaView } from "../src/sim/ninjaFight";

const NINJA: NinjaView = {
  position: { x: 10, y: 0.9, z: -3.6 },
  hp: 52.5,
  maxHp: 60,
  state: "hiding",
  feetHeight: 0,
  seen: false,
  inShadow: true,
  hookLine: null,
};

describe("Ninja F3 lines (spec 006 item 23)", () => {
  it("shows none and the spawn state when there is no Ninja", () => {
    expect(ninjaDebugLines(null, false)).toEqual(["Ninja: none", "Ninja spawns: on"]);
    expect(ninjaDebugLines(null, true)).toEqual(["Ninja: none", "Ninja spawns: paused"]);
  });

  it("shows HP, position, feet height, state, seen, in shadow and spawns", () => {
    const lines = ninjaDebugLines(NINJA, false);
    expect(lines).toEqual([
      "Ninja HP: 53 / 60",
      "Ninja position: x 10.00 m, z -3.60 m (x 5.56, z -2.00 body lengths)",
      "Ninja feet height: 0.00 m (0.00 body lengths)",
      "Ninja state: hiding",
      "Ninja seen: no",
      "Ninja in shadow: yes",
      "Ninja spawns: on",
    ]);
  });

  it("shows seen yes and every state label as given", () => {
    const lines = ninjaDebugLines({ ...NINJA, seen: true, inShadow: false, state: "grappling", feetHeight: 3.6 }, true);
    expect(lines).toContain("Ninja seen: yes");
    expect(lines).toContain("Ninja in shadow: no");
    expect(lines).toContain("Ninja state: grappling");
    expect(lines).toContain("Ninja feet height: 3.60 m (2.00 body lengths)");
    expect(lines).toContain("Ninja spawns: paused");
  });
});
