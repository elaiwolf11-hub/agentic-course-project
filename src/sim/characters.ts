/**
 * Spec 007a-0: which Character the game starts with. Spirit Warrior is the default; the address option
 * `character=test` starts the Test Character, a debug tool the old checks run on. Read once at page load.
 * Spec 007a: each Character has its own kit: how high it jumps and which moves its mouse buttons throw.
 */
import { JUMP_HEIGHT, RUN_SPEED } from "./config";
import type { FlightStats } from "./flight";
import { getSpiritStats } from "./spiritConfig";

/** "punch-slash": left click punches, right click slashes (spec 004). "combo-knock": spec 007a's combo, and since spec 015a the kick on right click. */
export type MoveSet = "punch-slash" | "combo-knock";

export interface CharacterKit {
  /** Peak height of each jump, in metres. */
  readonly jumpHeight: number;
  /** Spec 007c: top run speed in m/s; the dash is a multiple of it. */
  readonly runSpeed: number;
  readonly moves: MoveSet;
  /** Spec 014 criterion 12: a Character flies when its kit has Flight, with these numbers. */
  readonly flight?: FlightStats;
}

export interface CharacterChoice {
  readonly id: "spirit-warrior" | "test";
  /** The name the health bar and the F3 panel show. */
  readonly name: string;
  readonly kit: CharacterKit;
}

/**
 * Spec 014: Spirit Warrior's Flight (all Tuning). Slow is about his run; fast is above the feet beam's top speed (30).
 * Read-only, and kept apart from his spec 011 stats: Flight is a piece his kit carries (criterion 12).
 */
const SPIRIT_FLIGHT: FlightStats = Object.freeze({ slowSpeed: 15, fastSpeed: 40, slowClimb: 10, fastClimb: 20, takeOffRise: 1 });

/** Today's moves and numbers: what the game does when no Character is named (the old tests and checks). */
export const TEST_KIT: CharacterKit = { jumpHeight: JUMP_HEIGHT, runSpeed: RUN_SPEED, moves: "punch-slash" };

export const SPIRIT_WARRIOR: CharacterChoice = {
  id: "spirit-warrior",
  name: "Spirit Warrior",
  kit: { jumpHeight: getSpiritStats().jumpHeight, runSpeed: RUN_SPEED * getSpiritStats().runMultiplier, moves: "combo-knock", flight: SPIRIT_FLIGHT },
};
export const TEST_CHARACTER: CharacterChoice = { id: "test", name: "Test Character", kit: TEST_KIT };

const OPTION = "character";
const TEST_VALUE = "test";

/** `search` is the address's query part, such as `location.search`. Any value but exactly "test" starts Spirit Warrior. */
export function chooseCharacter(search: string): CharacterChoice {
  return new URLSearchParams(search).get(OPTION) === TEST_VALUE ? TEST_CHARACTER : SPIRIT_WARRIOR;
}

export function characterDebugLine(choice: CharacterChoice): string {
  return `character: ${choice.name}`;
}
