/** Spec 004: the Character's health, Out of Combat and regen, as plain logic with no browser or physics. */
import {
  CHARACTER_MAX_HP,
  OUT_OF_COMBAT_DELAY,
  RECENT_DAMAGE_SHRINK_PER_SECOND,
  REGEN_PER_SECOND,
} from "./combatConfig";

export interface HealthState {
  readonly hp: number;
  readonly maxHp: number;
  /** Seconds since the Character last dealt or took damage. */
  readonly sinceCombat: number;
}

export function initialHealth(maxHp: number = CHARACTER_MAX_HP): HealthState {
  return { hp: maxHp, maxHp, sinceCombat: OUT_OF_COMBAT_DELAY };
}

export function isOutOfCombat(state: HealthState): boolean {
  return state.sinceCombat >= OUT_OF_COMBAT_DELAY;
}

export function isDead(state: HealthState): boolean {
  return state.hp <= 0;
}

export function takeDamage(state: HealthState, amount: number): HealthState {
  return { ...state, hp: Math.max(0, state.hp - amount), sinceCombat: 0 };
}

/** The Character landed a hit on an Enemy: it is in combat again. */
export function dealtDamage(state: HealthState): HealthState {
  return { ...state, sinceCombat: 0 };
}

export function tickHealth(state: HealthState, dt: number): HealthState {
  const sinceCombat = state.sinceCombat + dt;
  const healing = isOutOfCombat(state) && state.hp > 0;
  const hp = healing ? Math.min(state.maxHp, state.hp + REGEN_PER_SECOND * dt) : state.hp;
  return { ...state, hp, sinceCombat };
}

/** The lighter "recent damage" strip: it shrinks down to the health at a steady pace and jumps up at once. */
export function tickRecentDamage(trail: number, hp: number, dt: number): number {
  if (trail <= hp) return hp;
  return Math.max(hp, trail - RECENT_DAMAGE_SHRINK_PER_SECOND * dt);
}
