/**
 * Spec 011 behaviour 2: what Spirit Warrior's moves need from the fight (`Combat`): the Simulation, the Enemies in
 * reach, and the hits, throws and stuns dealt to them. Combat owns the Enemies; the moves reach them through this.
 */
import type { Target, Vec3 } from "./attacks";
import type { Aim } from "./combatTypes";
import type { Vec2 } from "./movement";
import type { Simulation } from "./simulation";

export interface FightHost {
  readonly sim: Simulation;
  /** Every Enemy body the Character's attacks can reach, read at the time of the call. */
  targets(): Target[];
  hitTarget(id: number, damage: number): void;
  /** `lift`: the Enemy's upward start (m/s); the usual knock hop when left out. */
  knockTarget(id: number, direction: Vec2, distance: number, lift?: number): void;
  isKnocked(id: number): boolean;
  isStunned(id: number): boolean;
  stunTarget(id: number, seconds: number): void;
  /** Where launches leave from: the figure's hand point. */
  launchPoint(): Vec3;
  /** Toward what the crosshair is on; `beyondFrom`: only Enemies past `from` (feet beam). */
  aimDirection(from: Vec3, aim: Aim, beyondFrom?: boolean): Vec3;
}
