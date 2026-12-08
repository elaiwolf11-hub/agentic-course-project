/** Spec 007a readings 4 and 5: the F3 lines for the combo and the knock-away. */
import { describe, expect, it } from "vitest";
import { spiritDebugLines } from "../src/sim/spiritReadout";

describe("spirit F3 lines", () => {
  it("shows only the combo line when no Enemy is on the Stage", () => {
    expect(spiritDebugLines(0, null, null)).toEqual(["combo: 0"]);
  });

  it("shows the blow number, then the Brute and Ninja knocked lines in that order", () => {
    expect(spiritDebugLines(3, { knocked: true }, { knocked: false })).toEqual([
      "combo: 3",
      "Brute knocked: yes",
      "Ninja knocked: no",
    ]);
  });

  it("leaves out the line of an Enemy that is not there", () => {
    expect(spiritDebugLines(5, null, { knocked: true })).toEqual(["combo: 5", "Ninja knocked: yes"]);
    expect(spiritDebugLines(1, { knocked: false }, null)).toEqual(["combo: 1", "Brute knocked: no"]);
  });

  it("reads a view without the knocked flag as not knocked", () => {
    expect(spiritDebugLines(0, {}, {})).toEqual(["combo: 0", "Brute knocked: no", "Ninja knocked: no"]);
  });
});
