/**
 * Spec 007b (DRAFT) behaviours 1-3: Spirit Warrior's ki bar as plain logic, with no physics. It decides how ki
 * fills (charge, melee hits, passive) and whether the ki blast and the energy wave may fire; Combat flies them.
 */
import { getMoveStats, getSpiritStats } from "./spiritConfig";

export interface KiState {
  readonly ki: number;
  /** Charging this step (F3 `ki charging: yes`). */
  readonly charging: boolean;
  /** Seconds left before the next ki blast or wave; 0 means ready. */
  readonly blastCooldown: number;
  readonly waveCooldown: number;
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
  /** Spec 007c v3: the feet beam fires this step (Combat decides that, with feetBeam.ts). */
  readonly feetBeam?: boolean;
  /** Combo blows or knock-aways that hit at least one Enemy this step (reading 3). */
  readonly meleeHits: number;
}

export interface KiFired {
  readonly blast: boolean;
  readonly wave: boolean;
}

/** Float slack when fixed steps add up to a cooldown. */
const TIME_EPSILON = 1e-9;

export function initialKi(): KiState {
  return { ki: getSpiritStats().kiMax, charging: false, blastCooldown: 0, waveCooldown: 0 };
}

/** Spec 007b reading 2: C held, standing still and free to act. While charging, no attack comes out (v7). */
export function isCharging(input: Pick<KiInput, "charge" | "still" | "canAct">): boolean {
  return input.charge && input.still && input.canAct;
}

function refill(state: KiState, input: KiInput, dt: number): KiState {
  const charging = isCharging(input);
  // Spec 007c v3: while the feet beam fires, ki does not fill passively, so it drains at exactly its rate.
  const stats = getSpiritStats();
  const passive = input.feetBeam === true ? 0 : stats.kiPassiveRate;
  const gained = (passive + (charging ? stats.kiChargeRate : 0)) * dt + input.meleeHits * stats.kiPerMeleeHit;
  return {
    ki: Math.min(stats.kiMax, state.ki + gained),
    charging,
    blastCooldown: Math.max(0, state.blastCooldown - dt),
    waveCooldown: Math.max(0, state.waveCooldown - dt),
  };
}

function ready(cooldown: number): boolean {
  return cooldown <= TIME_EPSILON;
}

/** One fixed step: ki fills first, then the blast and the wave fire if they can, and the feet beam (spec 007c v3) drains. */
export function stepKi(state: KiState, input: KiInput, dt: number): { state: KiState; fired: KiFired } {
  const filled = refill(state, input, dt);
  const free = input.canAct && !filled.charging;
  const kiBlast = getMoveStats("kiBlast");
  const blast = input.blast && free && ready(filled.blastCooldown) && filled.ki >= kiBlast.cost;
  const afterBlast: KiState = blast ? { ...filled, ki: filled.ki - kiBlast.cost, blastCooldown: kiBlast.cooldown } : filled;
  const waveStats = getMoveStats("wave");
  const wave = input.wave && free && ready(afterBlast.waveCooldown) && afterBlast.ki >= waveStats.cost;
  const afterWave: KiState = wave ? { ...afterBlast, ki: afterBlast.ki - waveStats.cost, waveCooldown: waveStats.cooldown } : afterBlast;
  const afterBeam: KiState = input.feetBeam === true ? { ...afterWave, ki: Math.max(0, afterWave.ki - getMoveStats("feetBeam").drain * dt) } : afterWave;
  return { state: afterBeam, fired: { blast, wave } };
}

/** The F3 lines for Spirit Warrior's ki, at the very end of the panel (reading 1). */
export function kiDebugLines(state: KiState, superMenuOpen: boolean): string[] {
  return [
    `ki: ${Math.floor(state.ki)} / ${getSpiritStats().kiMax}`,
    `ki charging: ${state.charging ? "yes" : "no"}`,
    `super menu: ${superMenuOpen ? "open" : "closed"}`,
  ];
}
