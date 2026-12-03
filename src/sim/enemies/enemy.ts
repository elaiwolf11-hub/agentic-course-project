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
  /** Spec 006: how it reacts to being in or out of the player's camera view, in words (absent: it does not react). */
  readonly viewReaction?: string;
  /** Spec 006: how it uses natural shadow, in words (absent: it does not). */
  readonly shadowReaction?: string;
}

/**
 * The parts of every Enemy that waited on later specs when 004 was built. Spec 006 filled the view and shadow
 * reactions for the Ninja (the Brute still has none); docs/unfinished.md lists what the others wait on.
 */
export const ENEMY_SLOTS = ["reactToView", "reactToShadow", "scaledNumbers", "defeatRunPoints"] as const;

/** Spec 006: how the Enemy reacts to being in or out of the player's camera view, or null if it does not. */
export function reactToView(enemy: EnemyDefinition): string | null {
  return enemy.viewReaction ?? null;
}

/** Spec 006: how the Enemy uses natural shadow, or null if it does not. */
export function reactToShadow(enemy: EnemyDefinition): string | null {
  return enemy.shadowReaction ?? null;
}

/** EMPTY SLOT (docs/unfinished.md): numbers scaled to the level played. Until levels exist, every Enemy keeps its own. */
export function scaledNumbers(enemy: EnemyDefinition, _level: number): EnemyDefinition {
  return enemy;
}

/** EMPTY SLOT (docs/unfinished.md): Run Points the player earns for defeating this Enemy. */
export function defeatRunPoints(_enemy: EnemyDefinition): number {
  return 0;
}
