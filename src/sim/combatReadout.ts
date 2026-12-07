/** Spec 004 item 20 and spec 005 item 16: the combat lines of the F3 debug panel, as plain text. */
import type { BruteView } from "./combat";
import { BODY_HEIGHT } from "./config";
import { isOutOfCombat, type HealthState } from "./health";
import type { NinjaView } from "./ninjaFight";

function metres(value: number): string {
  return value.toFixed(2);
}

function bodyLengths(value: number): string {
  return (value / BODY_HEIGHT).toFixed(2);
}

/** HP as both the health bar and F3 show it, rounded up so a living Character never reads 0. */
export function hpText(hp: number, maxHp: number): string {
  return `${Math.ceil(hp)} / ${maxHp}`;
}

export function combatDebugLines(health: HealthState, brute: BruteView | null, spawnsPaused: boolean, pinned: boolean): string[] {
  const character = [
    `HP: ${hpText(health.hp, health.maxHp)}`,
    `Out of Combat: ${isOutOfCombat(health) ? "yes" : "no"}`,
    `pinned: ${pinned ? "yes" : "no"}`,
  ];
  const spawns = `Brute spawns: ${spawnsPaused ? "paused" : "on"}`;
  if (!brute) return [...character, "Brute: none", spawns];
  const { x, z } = brute.position;
  const feet = Math.max(0, brute.feetHeight);
  return [
    ...character,
    `Brute HP: ${brute.hp} / ${brute.maxHp}`,
    `Brute position: x ${metres(x)} m, z ${metres(z)} m (x ${bodyLengths(x)}, z ${bodyLengths(z)} body lengths)`,
    `Brute feet height: ${metres(feet)} m (${bodyLengths(feet)} body lengths)`,
    `Brute state: ${brute.state}`,
    spawns,
  ];
}

/** Spec 006 item 23: the Ninja's lines of the F3 panel, shown after the Brute's (which stay as they are). */
export function ninjaDebugLines(ninja: NinjaView | null, spawnsPaused: boolean): string[] {
  const spawns = `Ninja spawns: ${spawnsPaused ? "paused" : "on"}`;
  if (!ninja) return ["Ninja: none", spawns];
  const { x, z } = ninja.position;
  const feet = Math.max(0, ninja.feetHeight);
  return [
    `Ninja HP: ${Math.ceil(ninja.hp)} / ${ninja.maxHp}`,
    `Ninja position: x ${metres(x)} m, z ${metres(z)} m (x ${bodyLengths(x)}, z ${bodyLengths(z)} body lengths)`,
    `Ninja feet height: ${metres(feet)} m (${bodyLengths(feet)} body lengths)`,
    `Ninja state: ${ninja.state}`,
    `Ninja seen: ${ninja.seen ? "yes" : "no"}`,
    `Ninja in shadow: ${ninja.inShadow ? "yes" : "no"}`,
    spawns,
  ];
}
