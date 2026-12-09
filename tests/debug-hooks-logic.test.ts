/** Spec 007a-4: the debug hooks' plain logic (switch, F3 lines, units, surfaces, aim), no physics. */
import { describe, expect, it } from "vitest";
import { CAMERA_MAX_PITCH, CAMERA_MIN_PITCH } from "../src/sim/camera";
import { BODY_HEIGHT, CHARACTER_RADIUS, STAGE_HALF_SIZE } from "../src/sim/config";
import { debugHookLines, debugHooksEnabled, loadingDebugHooks } from "../src/sim/debugHooks";
import { aimToRig, characterSpot, FINISH_PLATFORM_SPOT, surfaceTop } from "../src/sim/debugPlacement";

describe("the ?debug=1 switch (behaviour 1)", () => {
  it("is on with debug=1, alone or with the Test Character", () => {
    expect(debugHooksEnabled("?debug=1")).toBe(true);
    expect(debugHooksEnabled("?character=test&debug=1")).toBe(true);
  });

  it("is off without it, or with any other value", () => {
    for (const search of ["", "?character=test", "?debug=0", "?debug=true", "?debug=", "?debug"]) {
      expect(debugHooksEnabled(search)).toBe(false);
    }
  });
});

describe("before the game has loaded", () => {
  it("every hook answers ok: false, still loading, and throws nothing", () => {
    const hooks = loadingDebugHooks();
    for (const result of [hooks.placeCharacter(1, 1), hooks.aim(0, 0), hooks.placeEnemy("brute", 2), hooks.holdEnemy("brute", true)]) {
      expect(result).toEqual({ ok: false, reason: "the game is still loading" });
    }
  });
});

describe("the F3 debug lines (reading 6)", () => {
  it("are the three lines, in order", () => {
    expect(debugHookLines(false, false)).toEqual(["debug hooks: on", "Brute held: no", "Ninja held: no"]);
    expect(debugHookLines(true, false)).toEqual(["debug hooks: on", "Brute held: yes", "Ninja held: no"]);
    expect(debugHookLines(false, true)).toEqual(["debug hooks: on", "Brute held: no", "Ninja held: yes"]);
  });
});

describe("the surface under a body (readings 2 and 3)", () => {
  it("is the ground on open ground", () => {
    expect(surfaceTop(20, 0, CHARACTER_RADIUS)).toBe(0);
  });

  it("is a box's top inside the box, and the finish platform's top on it", () => {
    expect(surfaceTop(0, -12, CHARACTER_RADIUS)).toBe(3); // the first box, 3 m tall
    expect(surfaceTop(-36, 29, CHARACTER_RADIUS)).toBe(13);
  });

  it("counts a box the body would cut into, even with its centre just outside it", () => {
    // The first box spans x -3..3, z -15..-9: a centre 0.2 m past its side is within the Character's 0.4 m radius.
    expect(surfaceTop(3.2, -12, CHARACTER_RADIUS)).toBe(3);
    expect(surfaceTop(3.5, -12, CHARACTER_RADIUS)).toBe(0);
  });

  it("measures to a box's corner as the round body does", () => {
    // 0.3 m past the corner on both axes is 0.42 m away: clear of a 0.4 m radius.
    expect(surfaceTop(3.3, -8.7, CHARACTER_RADIUS)).toBe(0);
    expect(surfaceTop(3.2, -8.8, CHARACTER_RADIUS)).toBe(3);
  });
});

describe("where placeCharacter puts the Character (readings 1 to 3)", () => {
  it("takes x and z in body lengths and stands on the highest surface there", () => {
    expect(characterSpot(5, -3, undefined)).toEqual({ ok: true, x: 5 * BODY_HEIGHT, z: -3 * BODY_HEIGHT, feet: 0 });
    const onBox = characterSpot(0, -12 / BODY_HEIGHT, undefined);
    expect(onBox.ok && onBox.feet).toBe(3);
  });

  it("puts the feet at a given height, but never inside a box", () => {
    const high = characterSpot(5, -5, 3);
    expect(high.ok && high.feet).toBeCloseTo(3 * BODY_HEIGHT);
    const low = characterSpot(0, -12 / BODY_HEIGHT, 0.5); // 0.9 m, inside the 3 m box
    expect(low.ok && low.feet).toBe(3);
  });

  it("refuses a spot past the Stage wall", () => {
    const edge = (STAGE_HALF_SIZE - CHARACTER_RADIUS) / BODY_HEIGHT;
    expect(characterSpot(edge, 0, undefined).ok).toBe(true);
    expect(characterSpot(edge + 0.01, 0, undefined).ok).toBe(false);
    expect(characterSpot(0, -30, undefined).ok).toBe(false);
  });

  it("knows the finish platform's top", () => {
    expect(FINISH_PLATFORM_SPOT).toEqual({ x: -36, z: 29, feet: 13 });
  });
});

describe("aim in degrees (reading 1)", () => {
  it("turns the yaw to radians", () => {
    expect(aimToRig(90, 0).yaw).toBeCloseTo(Math.PI / 2);
    expect(aimToRig(-45, 0).yaw).toBeCloseTo(-Math.PI / 4);
  });

  it("looks up for a positive pitch and down for a negative one, held inside the camera's limits", () => {
    // The rig's pitch puts the camera above the Character when positive, so it looks down.
    expect(aimToRig(0, 90).pitch).toBe(CAMERA_MIN_PITCH);
    expect(aimToRig(0, -90).pitch).toBe(CAMERA_MAX_PITCH);
    expect(aimToRig(0, -10).pitch).toBeCloseTo((10 * Math.PI) / 180);
    expect(aimToRig(0, 0).pitch).toBe(0);
  });
});
