/** Spec 004 item 20: the combat lines of the F3 debug panel, as plain text. */
import type { BruteView } from "./combat";
import { BODY_HEIGHT } from "./config";
import { isOutOfCombat, type HealthState } from "./health";

function metres(value: number): string {
  return value.toFixed(2);
}

function bodyLengths(value: number): string {
  return (value / BODY_HEIGHT).toFixed(2);
}

export function combatDebugLines(health: HealthState, brute: BruteView | null, spawnsPaused: boolean): string[] {
  const character = [`HP: ${Math.round(health.hp)} / ${health.maxHp}`, `Out of Combat: ${isOutOfCombat(health) ? "yes" : "no"}`];
  const spawns = `Brute spawns: ${spawnsPaused ? "paused" : "on"}`;
  if (!brute) return [...character, "Brute: none", spawns];
  const { x, z } = brute.position;
  return [
    ...character,
    `Brute HP: ${brute.hp} / ${brute.maxHp}`,
    `Brute position: x ${metres(x)} m, z ${metres(z)} m (x ${bodyLengths(x)}, z ${bodyLengths(z)} body lengths)`,
    `Brute state: ${brute.state}`,
    spawns,
  ];
}
