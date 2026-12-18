/**
 * Spec 004: the Test Character's moves, the punch (left click) and the ranged slash (right click), out of Combat
 * (spec 012, so combat.ts stays small). Like SpiritFighter, they read the fighter's record and give back a new part of
 * it, and they reach the Enemies through the FightHost.
 */
import { launchSlash, punchTargets, readyCooldowns, stepSlash, tryAttack, type SlashState, type Vec3 } from "./attacks";
import { PUNCH_DAMAGE, SLASH_DAMAGE } from "./combatConfig";
import type { CombatEvents, CombatInput } from "./combatTypes";
import type { FightHost } from "./fightHost";
import type { FighterState, MoveResult } from "./fighterState";
import { startsAfresh, type FighterValues, type ValuesOf } from "./fighterValues";
import { cameraForward } from "./movement";

/** Spec 013: the punch and slash's values in the fighter's record; Run over makes the cooldowns ready and drops the slashes. */
export const PUNCH_SLASH_VALUES = {
  cooldowns: startsAfresh(readyCooldowns),
  slashes: startsAfresh((): readonly SlashState[] => []),
} satisfies FighterValues;

/** Spec 012: the part of a fighter's record the punch and the slash change. */
type PunchSlashPart = ValuesOf<typeof PUNCH_SLASH_VALUES>;

export class PunchSlashMoves {
  constructor(private readonly host: FightHost) {}

  /** The punch and the slash, each when its cooldown allows; nothing while pinned. */
  attack(fighter: FighterState, input: CombatInput): MoveResult<PunchSlashPart> {
    let state: PunchSlashPart = { cooldowns: fighter.cooldowns, slashes: fighter.slashes };
    let events: Partial<CombatEvents> = {};
    if (this.host.sim.state.pinned) return { state, events };
    // Spec 007a-3 reading 14 (criterion 5): Ctrl + left click does not punch for the Test Character either.
    if (input.punch) {
      const punch = tryAttack(state.cooldowns, "punch");
      state = { ...state, cooldowns: punch.cooldowns };
      if (punch.fired) {
        // Spec 006 item 21: the punch hits every Enemy in its reach.
        const ids = punchTargets(this.host.sim.state.position, cameraForward(input.yaw), this.host.targets());
        for (const id of ids) this.host.hitTarget(id, PUNCH_DAMAGE);
        const hit = ids.length > 0;
        events = { punched: true, punchHit: hit };
      }
    }
    if (input.slash) {
      const slash = tryAttack(state.cooldowns, "slash");
      state = { ...state, cooldowns: slash.cooldowns };
      if (slash.fired) {
        const from = this.host.launchPoint();
        state = { ...state, slashes: [...state.slashes, launchSlash(from, this.host.aimDirection(from, input.aim))] };
        events = { ...events, slashLaunched: true };
      }
    }
    return { state, events };
  }

  /** The slashes in flight, one step on; Combat calls this for either Character. */
  flySlashes(fighter: FighterState, dt: number): MoveResult<Pick<FighterState, "slashes">> {
    const targets = this.host.targets();
    const obstacle = (from: Vec3, direction: Vec3, max: number): number => this.host.sim.freeDistance(from, direction, max);
    let hitAt: Vec3 | null = null;
    const flying: SlashState[] = [];
    for (const slash of fighter.slashes) {
      const result = stepSlash(slash, dt, targets, obstacle);
      if (result.hitId !== null) {
        this.host.hitTarget(result.hitId, SLASH_DAMAGE);
        hitAt = result.hitAt;
      }
      if (result.slash) flying.push(result.slash);
    }
    return { state: { slashes: flying }, events: hitAt ? { slashHitAt: hitAt } : {} };
  }
}
