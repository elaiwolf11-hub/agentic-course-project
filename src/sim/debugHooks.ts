/**
 * Spec 007a-4: the debug hooks, only with `?debug=1`. The tester's browser script calls them to set a scene:
 * place the Character and aim the camera, place an Enemy in front of it and hold it calm. Every call answers
 * `{ ok: true }` or `{ ok: false, reason }` and never throws; a call that fails changes nothing (criterion 7).
 * They add no key, button or click (reading 7). Later features add their own hooks under the same rules (reading 8).
 */
import type { Combat } from "./combat";
import { aimToRig, characterSpot, enemySpot, FINISH_PLATFORM_SPOT, type Placement } from "./debugPlacement";
import { BRUTE } from "./enemies/bruteTuning";
import { NINJA } from "./enemies/ninjaTuning";
import { cameraForward } from "./movement";
import { getSpiritStats } from "./spiritConfig";
import type { Simulation } from "./simulation";

const SPIRIT_STATS = getSpiritStats();

export type HookResult = { readonly ok: true } | { readonly ok: false; readonly reason: string };
export type EnemyKind = "brute" | "ninja";

export interface DebugHooks {
  /** `(x, z[, height])` in body lengths, or `("finish-platform")`. */
  placeCharacter(...args: unknown[]): HookResult;
  /** Degrees: yaw as the F3 `camera` line shows it, pitch -90 (down) to 90 (up). */
  aim(yaw: unknown, pitch: unknown): HookResult;
  /** A fresh Enemy `metres` in front of the Character, facing it. */
  placeEnemy(kind: unknown, metres: unknown): HookResult;
  holdEnemy(kind: unknown, on: unknown): HookResult;
  /** Spec 007b reading 14: Spirit Warrior's ki, a number from 0 to the maximum. */
  setKi(value: unknown): HookResult;
}

/** What the hooks act on: the game, and the camera rig's yaw and aim (radians, the rig's own pitch). */
export interface DebugHookHost {
  readonly sim: Simulation;
  readonly combat: Combat;
  yaw(): number;
  setAim(yaw: number, pitch: number): void;
  /** Called after a body was placed, so the screen draws it there at once (no slide from the old spot). */
  placed?(): void;
}

const SWITCH = "debug";
const SWITCH_ON = "1";
const MIN_PITCH_DEGREES = -90;
const MAX_PITCH_DEGREES = 90;
const FINISH_PLATFORM = "finish-platform";
/** A fresh answer every call, so a caller that changes one answer changes no later one. */
const ok = (): HookResult => ({ ok: true });
const RADIUS: Record<EnemyKind, number> = { brute: BRUTE.radius, ninja: NINJA.radius };

/** Behaviour 1: the hooks exist only when the address has `debug=1` (alone or with other switches). */
export function debugHooksEnabled(search: string): boolean {
  return new URLSearchParams(search).get(SWITCH) === SWITCH_ON;
}

/** Reading 6: the F3 panel's last three lines with `?debug=1`. A held line reads no when that Enemy is not there. */
export function debugHookLines(bruteHeld: boolean, ninjaHeld: boolean): readonly string[] {
  const yesNo = (on: boolean): string => (on ? "yes" : "no");
  return ["debug hooks: on", `Brute held: ${yesNo(bruteHeld)}`, `Ninja held: ${yesNo(ninjaHeld)}`];
}

function fail(reason: string): HookResult {
  return { ok: false, reason };
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isKind(value: unknown): value is EnemyKind {
  return value === "brute" || value === "ninja";
}

/** Runs a hook; any error becomes `{ ok: false, reason }` (criterion 7: a hook never throws). */
function guard(hook: () => HookResult): HookResult {
  try {
    return hook();
  } catch (error) {
    return fail(`the hook failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/** placeCharacter's arguments as a spot in metres, or why they are wrong. */
function characterPlacement(args: readonly unknown[]): Placement {
  const [x, z, height] = args;
  if (args.length === 1 && x === FINISH_PLATFORM) return { ok: true, ...FINISH_PLATFORM_SPOT };
  if (typeof x === "string") return { ok: false, reason: `unknown place "${x}" (the only named place is "${FINISH_PLATFORM}")` };
  if (!isNumber(x) || !isNumber(z)) return { ok: false, reason: "x and z must be numbers (body lengths)" };
  if (height !== undefined && !isNumber(height)) return { ok: false, reason: "height must be a number (body lengths)" };
  return characterSpot(x, z, height);
}

/** Hooks for the moment before the game has loaded: every call answers that it is still loading. */
export function loadingDebugHooks(): DebugHooks {
  const loading = (): HookResult => fail("the game is still loading");
  return { placeCharacter: loading, aim: loading, placeEnemy: loading, holdEnemy: loading, setKi: loading };
}

export function createDebugHooks(host: DebugHookHost): DebugHooks {
  const { sim, combat } = host;
  return {
    placeCharacter: (...args) =>
      guard(() => {
        const spot = characterPlacement(args);
        if (!spot.ok) return fail(spot.reason);
        combat.placeCharacter(spot.x, spot.z, spot.feet);
        host.placed?.();
        return ok();
      }),
    aim: (yaw, pitch) =>
      guard(() => {
        if (!isNumber(yaw) || !isNumber(pitch)) return fail("yaw and pitch must be numbers (degrees)");
        if (pitch < MIN_PITCH_DEGREES || pitch > MAX_PITCH_DEGREES) return fail("pitch must be from -90 (down) to 90 (up)");
        const rig = aimToRig(yaw, pitch);
        host.setAim(rig.yaw, rig.pitch);
        return ok();
      }),
    placeEnemy: (kind, metres) =>
      guard(() => {
        if (!isKind(kind)) return fail('kind must be "brute" or "ninja"');
        if (!isNumber(metres)) return fail("the distance must be a number (metres)");
        const { x, z } = sim.state.position;
        const spot = enemySpot({ x, z }, cameraForward(host.yaw()), metres, RADIUS[kind]);
        if (!spot.ok) return fail(spot.reason);
        if (!combat.placeEnemy(kind, { x: spot.x, z: spot.z }, spot.feet)) return fail(`there is no ${kind} in this game`);
        host.placed?.();
        return ok();
      }),
    holdEnemy: (kind, on) =>
      guard(() => {
        if (!isKind(kind)) return fail('kind must be "brute" or "ninja"');
        if (typeof on !== "boolean") return fail("the second argument must be true or false");
        return combat.holdEnemy(kind, on) ? ok() : fail(`there is no ${kind} on the Stage`);
      }),
    setKi: (value) =>
      guard(() => {
        if (!isNumber(value) || value < 0 || value > SPIRIT_STATS.kiMax) return fail(`ki must be a number from 0 to ${SPIRIT_STATS.kiMax}`);
        return combat.setKi(value) ? ok() : fail("the Test Character has no ki");
      }),
  };
}
