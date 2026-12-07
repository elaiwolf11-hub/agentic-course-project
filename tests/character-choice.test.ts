import { describe, expect, it } from "vitest";
import { characterDebugLine, chooseCharacter, SPIRIT_WARRIOR, TEST_CHARACTER } from "../src/sim/characters";

describe("Character choice (spec 007a-0 criteria 1-3)", () => {
  it("starts Spirit Warrior when the address has no option", () => {
    expect(chooseCharacter("")).toBe(SPIRIT_WARRIOR);
    expect(SPIRIT_WARRIOR.name).toBe("Spirit Warrior");
  });

  it("starts the Test Character with ?character=test", () => {
    expect(chooseCharacter("?character=test")).toBe(TEST_CHARACTER);
    expect(TEST_CHARACTER.name).toBe("Test Character");
  });

  it("finds the option among others", () => {
    expect(chooseCharacter("?debug=1&character=test")).toBe(TEST_CHARACTER);
  });

  it("starts Spirit Warrior for any other value, including another case (reading 1)", () => {
    for (const search of ["?character=", "?character=Test", "?character=ninja", "?character=test2", "?other=test"]) {
      expect(chooseCharacter(search)).toBe(SPIRIT_WARRIOR);
    }
  });

  it("names the Character in the F3 line", () => {
    expect(characterDebugLine(SPIRIT_WARRIOR)).toBe("character: Spirit Warrior");
    expect(characterDebugLine(TEST_CHARACTER)).toBe("character: Test Character");
  });
});
