/**
 * Spec 007a-0: which Character the game starts with. Spirit Warrior is the default; the address option
 * `character=test` starts the Test Character, a debug tool the old checks run on. Read once at page load.
 * In 007a-0 both share the same moves and numbers; Spirit Warrior's own moves come in 007a and 007b.
 */
export interface CharacterChoice {
  readonly id: "spirit-warrior" | "test";
  /** The name the health bar and the F3 panel show. */
  readonly name: string;
}

export const SPIRIT_WARRIOR: CharacterChoice = { id: "spirit-warrior", name: "Spirit Warrior" };
export const TEST_CHARACTER: CharacterChoice = { id: "test", name: "Test Character" };

const OPTION = "character";
const TEST_VALUE = "test";

/** `search` is the address's query part, such as `location.search`. Any value but exactly "test" starts Spirit Warrior. */
export function chooseCharacter(search: string): CharacterChoice {
  return new URLSearchParams(search).get(OPTION) === TEST_VALUE ? TEST_CHARACTER : SPIRIT_WARRIOR;
}

export function characterDebugLine(choice: CharacterChoice): string {
  return `character: ${choice.name}`;
}
