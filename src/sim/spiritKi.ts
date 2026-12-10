/**
 * Spec 007b (DRAFT) behaviours 1-3: Spirit Warrior's ki bar as plain logic, with no physics. It decides how ki
 * fills (charge, melee hits, passive) and whether the ki blast and the energy wave may fire; Combat flies them.
 */
import {
  KI_BLAST_COOLDOWN,
  KI_BLAST_COST,
  KI_CHARGE_RATE,
  KI_MAX,
  KI_PASSIVE_RATE,
  KI_PER_MELEE_HIT,
  WAVE_COOLDOWN,
  WAVE_COST,
  FEET_BLAST_COOLDOWN,
  FEET_BLAST_COST,
} from "./spiritConfig";

export interface KiState {
  readonly ki: number;
  /** Charging this step (F3 `ki charging: yes`). */
  readonly charging: boolean;
  /** Seconds left before the next ki blast or wave; 0 means ready. */
  readonly blastCooldown: number;
  readonly waveCooldown: number;
  /** Spec 007c: seconds left before the next feet blast. */
  readonly feetCooldown: number;
}

export interface KiInput {
  /** C is held. */
  readonly charge: boolean;
  /** Standing still on the ground or on top of something (reading 2). */
  readonly still: boolean;
  /** False while pinned: no charge and nothing fires (reading 5). */
  readonly canAct: boolean;
  /** Q pressed this step. */
  readonly blast: boolean;
  /** Ctrl + left click this step. */
  readonly wave: boolean;
  /** Spec 007c: Ctrl + Space this step. */
  readonly feetBlast?: boolean;
  /** Combo blows or knock-aways that hit at least one Enemy this step (reading 3). */
  readonly meleeHits: number;
}

export interface KiFired {
  readonly blast: boolean;
  readonly wave: boolean;
  /** Spec 007c: present (true) only when the feet blast fired; Combat launches the Character and draws the flash. */
  readonly feet?: true;
}

/** Float slack when fixed steps add up to a cooldown. */
const TIME_EPSILON = 1e-9;

export function initialKi(): KiState {
  return { ki: KI_MAX, charging: false, blastCooldown: 0, waveCooldown: 0, feetCooldown: 0 };
}

/** Spec 007b reading 2: C held, standing still and free to act. While charging, no attack comes out (v7). */
export function isCharging(input: Pick<KiInput, "charge" | "still" | "canAct">): boolean {
  return input.charge && input.still && input.canAct;
}

function refill(state: KiState, input: KiInput, dt: number): KiState {
  const charging = isCharging(input);
  const gained = (KI_PASSIVE_RATE + (charging ? KI_CHARGE_RATE : 0)) * dt + input.meleeHits * KI_PER_MELEE_HIT;
  return {
    ki: Math.min(KI_MAX, state.ki + gained),
    charging,
    blastCooldown: Math.max(0, state.blastCooldown - dt),
    waveCooldown: Math.max(0, state.waveCooldown - dt),
    feetCooldown: Math.max(0, state.feetCooldown - dt),
  };
}

function ready(cooldown: number): boolean {
  return cooldown <= TIME_EPSILON;
}

/** One fixed step: ki fills first, then the blast, the wave and the feet blast (spec 007c) fire if they can. */
export function stepKi(state: KiState, input: KiInput, dt: number): { state: KiState; fired: KiFired } {
  const filled = refill(state, input, dt);
  const free = input.canAct && !filled.charging;
  const blast = input.blast && free && ready(filled.blastCooldown) && filled.ki >= KI_BLAST_COST;
  const afterBlast: KiState = blast ? { ...filled, ki: filled.ki - KI_BLAST_COST, blastCooldown: KI_BLAST_COOLDOWN } : filled;
  const wave = input.wave && free && ready(afterBlast.waveCooldown) && afterBlast.ki >= WAVE_COST;
  const afterWave: KiState = wave ? { ...afterBlast, ki: afterBlast.ki - WAVE_COST, waveCooldown: WAVE_COOLDOWN } : afterBlast;
  const feet = input.feetBlast === true && free && ready(afterWave.feetCooldown) && afterWave.ki >= FEET_BLAST_COST;
  const afterFeet: KiState = feet ? { ...afterWave, ki: afterWave.ki - FEET_BLAST_COST, feetCooldown: FEET_BLAST_COOLDOWN } : afterWave;
  return { state: afterFeet, fired: feet ? { blast, wave, feet } : { blast, wave } };
}

/** The F3 lines for Spirit Warrior's ki, at the very end of the panel (reading 1). */
export function kiDebugLines(state: KiState, superMenuOpen: boolean): string[] {
  return [
    `ki: ${Math.floor(state.ki)} / ${KI_MAX}`,
    `ki charging: ${state.charging ? "yes" : "no"}`,
    `super menu: ${superMenuOpen ? "open" : "closed"}`,
  ];
}
