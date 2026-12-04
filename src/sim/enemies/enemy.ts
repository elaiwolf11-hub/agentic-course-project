/**
 * Spec 004: the base every Enemy is built on. Each Enemy has HP, a speed, its attacks, a way of moving,
 * a reaction to the player's view, a reaction to shadow, fixed or scaled numbers and a personality rule.
 */

export type NumbersKind = "fixed" | "scaled";

export interface EnemyAttack {
  readonly name: string;
  readonly damage: number;
}

export interface EnemyDefinition {
  readonly kind: string;
  /** Colour of its placeholder stickman. */
  readonly color: number;
  readonly maxHp: number;
  /** Ground speed in metres per second. */
  readonly speed: number;
  /** Standing height in metres. */
  readonly height: number;
  /** Body radius in metres. */
  readonly radius: number;
  /** Fixed numbers stay the same all game; scaled numbers follow the level played (see scaledNumbers). */
  readonly numbers: NumbersKind;
  readonly attacks: readonly EnemyAttack[];
  /** How it moves through the Stage, in words. */
  readonly movement: string;
  /** The lore that drives its behaviour. */
  readonly personality: string;
}

/**
 * The parts of every Enemy that wait on later specs. Each has a place here and stays empty for now;
 * docs/unfinished.md says what each one waits on.
 */
export const ENEMY_SLOTS = ["reactToView", "reactToShadow", "scaledNumbers", "defeatRunPoints"] as const;

/** EMPTY SLOT (docs/unfinished.md): how the Enemy reacts to being in or out of the player's camera view. */
export function reactToView(_enemy: EnemyDefinition): null {
  return null;
}

/** EMPTY SLOT (docs/unfinished.md): how the Enemy uses natural shadow. */
export function reactToShadow(_enemy: EnemyDefinition): null {
  return null;
}

/** EMPTY SLOT (docs/unfinished.md): numbers scaled to the level played. Until levels exist, every Enemy keeps its own. */
export function scaledNumbers(enemy: EnemyDefinition, _level: number): EnemyDefinition {
  return enemy;
}

/** EMPTY SLOT (docs/unfinished.md): Run Points the player earns for defeating this Enemy. */
export function defeatRunPoints(_enemy: EnemyDefinition): number {
  return 0;
}
