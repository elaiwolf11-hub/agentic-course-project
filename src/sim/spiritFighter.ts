/**
 * Spec 011 behaviour 2: Spirit Warrior's moves, out of the fight as a whole. Spec 007a: his combo;
 * spec 007b: his ki, the ki blast and the wave; spec 007c: the feet beam (FeetBeamMove). Combat owns the Enemies and
 * calls in here at the same points of its step as before; the moves reach the Enemies through the FightHost.
 * Spec 015a: his combo is four strikes, and each holds him on the ground until it lands; a right click is the last one, the kick.
 * Spec 012: his combo, ki, blasts and beam live in the fighter's record; each move reads it and gives back a new part.
 */
import { flatAwayFrom, punchTargets, type Vec3 } from "./attacks";
import type { Aim, CombatEvents, CombatInput } from "./combatTypes";
import { FIXED_DT } from "./config";
import { BEAM_VALUES, FeetBeamMove } from "./feetBeamMove";
import type { FightHost } from "./fightHost";
import type { FighterState, MoveResult } from "./fighterState";
import { keptOverRunOver, partOf, startsAfresh, type FighterValues, type ValuesOf } from "./fighterValues";
import { NO_INPUT, type SimInput } from "./input";
import { fireWave, launchKiBlast, stepKiBlast, type KiBlastState } from "./kiShots";
import { cameraForward } from "./movement";
import { getMoveStats, getSpiritStats } from "./spiritConfig";
import { initialKi, isCharging, stepKi, type KiFired } from "./spiritKi";
import { endCombo, initialSpiritMoves, shownStrike, stepSpiritMoves, type SpiritStrike } from "./spiritMoves";

/**
 * Spec 012: the part of a fighter's record Spirit Warrior's moves change. Combat merges it into its record as it is
 * after the move, because the hits a move deals change the fighter's health (in combat again) through the FightHost.
 */
type SpiritPart = ValuesOf<typeof SPIRIT_VALUES & typeof KI_SHOT_VALUES & typeof BEAM_VALUES>;

type ShotsPart = ValuesOf<typeof KI_SHOT_VALUES>;

/** Spec 015a reading 7: the Dash he is in, if any; one that began in the combo runs to its end, whatever strike is under way. */
export type DashUnderWay = "none" | "before the combo" | "in the combo";

/** The first ki blast's id. */
const FIRST_KI_BLAST_ID = 1;

/**
 * Spec 013: Spirit Warrior's values in the fighter's record. Run over starts the combo and the ki afresh; the kick's
 * pushed list (the Enemies still flying from it) is kept (spec 012 reading 1).
 */
export const SPIRIT_VALUES = {
  combo: startsAfresh(initialSpiritMoves),
  dash: startsAfresh((): DashUnderWay => "none"),
  lastBlowPushed: keptOverRunOver((): readonly number[] => []),
  ki: startsAfresh(initialKi),
} satisfies FighterValues;

/** Spec 013: the ki blasts in flight, dropped at Run over, and the next ki blast's id, kept. */
export const KI_SHOT_VALUES = {
  kiBlasts: startsAfresh((): readonly KiBlastState[] => []),
  nextKiBlastId: keptOverRunOver(() => FIRST_KI_BLAST_ID),
} satisfies FighterValues;

/** The strikes of one step: the kick's pushed list after them, and what each one did. */
interface Struck {
  readonly pushed: readonly number[];
  readonly struck: readonly Partial<CombatEvents>[];
}

export class SpiritFighter {
  private readonly beam: FeetBeamMove;

  constructor(private readonly host: FightHost) {
    this.beam = new FeetBeamMove(host);
  }

  /**
   * Spec 007a and 015a: Spirit Warrior's strikes (LMB) and the kick at once (RMB, no crescent); nothing while pinned.
   * Spec 007b: then ki fills (strikes that hit give some), and Q's ki blast and Ctrl + LMB's wave fire if they can.
   * Spec 007b v4 reading 6: Ctrl + RMB has no super in its slot yet, so it is the normal kick.
   */
  attack(fighter: FighterState, input: CombatInput, dt: number): MoveResult<SpiritPart> {
    const canAct = !this.host.sim.state.pinned;
    const charging = this.charging(fighter, input);
    const decided = this.beam.decide(partOf(BEAM_VALUES, fighter), input, canAct && !charging, fighter.ki.ki);
    // Spec 015a criterion 10: the feet beam breaks the combo off, and no strike starts while it fires.
    const beamOn = decided.beam.on;
    // Spec 007b v7 reading 2: while charging, no strike comes out (the ki moves are held back in stepKi).
    const melee = { left: input.punch && !charging && !beamOn, right: input.slash && !charging && !beamOn, canAct };
    const { state: combo, strikes } = stepSpiritMoves(beamOn ? endCombo(fighter.combo) : fighter.combo, melee, dt);
    const knocked = fighter.lastBlowPushed.filter((id) => this.host.isKnocked(id));
    const { pushed, struck } = this.strikeAll(strikes, input.yaw, knocked);
    const meleeHits = struck.filter((e) => e.punchHit === true).length;
    const kiInput = {
      charge: charging,
      still: this.standingStill(),
      canAct,
      blast: input.kiBlast === true,
      wave: input.ctrlLeft === true,
      feetBeam: beamOn,
      meleeHits,
    };
    const ki = stepKi(fighter.ki, kiInput, dt);
    const blows = struck.reduce<Partial<CombatEvents>>((events, e) => ({ ...events, ...e }), {});
    const stunned = this.beam.stunBodyHit(decided);
    const fired = stunned.beam.on ? this.beam.fire(stunned, input.aim, input.yaw, dt) : { state: stunned, events: {} };
    const beam = this.beam.stopWhenEmpty(fired.state, ki.state.ki);
    const broken = beam.beam.broken ? { beamBrokenAt: this.host.sim.state.position } : {};
    const shots = this.fireKi(fighter, ki.fired, input.aim);
    const own = partOf(SPIRIT_VALUES, fighter);
    const dash = this.dashAfter(fighter.dash, combo.combo.count > 0);
    const state: SpiritPart = { ...own, combo, dash, lastBlowPushed: pushed, ki: ki.state, ...shots.state, ...beam };
    return { state, events: { ...blows, ...shots.events, ...fired.events, ...broken } };
  }

  /**
   * Spec 007c criterion 3 (verify 2, L4): call before the Simulation's step; returns the move keys for it. On the
   * step a feet beam press starts the beam, the push takes over the speed at once (the keys are dropped and the run's
   * speed is stopped), so the run does not carry into the push for that one step.
   * Spec 015a behaviour 3: on the ground a strike holds him until it lands.
   */
  beforeStep(fighter: FighterState, move: SimInput, input: CombatInput): SimInput {
    const { sim } = this.host;
    const free = !sim.state.pinned && !this.charging(fighter, input);
    if (!this.beam.starts(fighter, input, free, fighter.ki.ki)) return this.holdForStrike(fighter, move, input);
    sim.thrust({ x: 0, y: sim.state.velocity.y, z: 0 });
    return { ...NO_INPUT, yaw: move.yaw };
  }

  /**
   * Spec 015a behaviour 3: the move keys while a strike holds him, from the step of the click to the step it lands. His feet
   * stay where they are but for the step into the strike. In the air nothing holds him, and the ways out always work: F, a
   * jump and a Dash (reading 7).
   */
  private holdForStrike(fighter: FighterState, move: SimInput, input: CombatInput): SimInput {
    const { sim } = this.host;
    const { grounded, inFlight, pinned, dashing, dashCharges } = sim.state;
    if (!grounded || inFlight || pinned || move.flight || move.jump) return move;
    if ((move.dash && dashCharges > 0) || (dashing && fighter.dash === "in the combo")) return move;
    const now = shownStrike(fighter.combo);
    const free = !this.charging(fighter, input);
    const clicks = { left: input.punch && free, right: input.slash && free, canAct: true };
    const next = shownStrike(stepSpiritMoves(fighter.combo, clicks, FIXED_DT).state);
    const holds = [now, next].some((strike) => strike !== null && !strike.landed);
    if (!holds) return move;
    const stepping = next?.stepping === true;
    // C held in a run charges once he stands still, which would swallow this very click: then he stops one step later.
    const clickedWithCharge = now === null && input.charge === true;
    if (!stepping && !clickedWithCharge) sim.standStill();
    return { ...NO_INPUT, yaw: move.yaw, pitch: move.pitch, forward: stepping };
  }

  /** The Dash he is in after this step; it keeps the name it began with. */
  private dashAfter(before: DashUnderWay, inCombo: boolean): DashUnderWay {
    if (!this.host.sim.state.dashing) return "none";
    if (before !== "none") return before;
    return inCombo ? "in the combo" : "before the combo";
  }

  /** Spec 007b: C charges ki while he stands still; spec 015a reading 11: not before he is back in his guard. */
  private charging(fighter: FighterState, input: CombatInput): boolean {
    if (shownStrike(fighter.combo) !== null) return false;
    return isCharging({ charge: input.charge === true, still: this.standingStill(), canAct: !this.host.sim.state.pinned });
  }

  /**
   * Spec 007b reading 2: on the ground (or on top of something) and come to a stop. Spec 014 criterion 9: or hovering in
   * place in Flight, where rising or sinking also counts as moving.
   */
  private standingStill(): boolean {
    const { grounded, inFlight, velocity } = this.host.sim.state;
    const speed = inFlight ? Math.hypot(velocity.x, velocity.y, velocity.z) : Math.hypot(velocity.x, velocity.z);
    return (grounded || inFlight) && speed < getSpiritStats().kiStillSpeed;
  }

  /** Spec 007b: the ki blast leaves the chest toward the aim; the wave hits at once along the same line. */
  private fireKi(shots: ShotsPart, fired: KiFired, aim: Aim): MoveResult<ShotsPart> {
    const unchanged = partOf(KI_SHOT_VALUES, shots);
    if (!fired.blast && !fired.wave) return { state: unchanged, events: {} };
    const from = this.host.launchPoint();
    const direction = this.host.aimDirection(from, aim);
    let state = unchanged;
    let events: Partial<CombatEvents> = {};
    if (fired.blast) {
      const id = shots.nextKiBlastId;
      state = { ...unchanged, kiBlasts: [...shots.kiBlasts, launchKiBlast(id, from, direction)], nextKiBlastId: id + 1 };
      events = { kiBlastFired: true };
    }
    if (fired.wave) {
      const beam = fireWave(from, direction, this.host.targets(), this.obstacleDistance());
      if (beam.hitId !== null) this.host.hitTarget(beam.hitId, getMoveStats("wave").damage);
      events = { ...events, wave: { from, to: beam.end, hit: beam.hitId !== null } };
    }
    return { state, events };
  }

  private obstacleDistance(): (from: Vec3, direction: Vec3, max: number) => number {
    return (from, direction, max) => this.host.sim.freeDistance(from, direction, max);
  }

  /** The ki blasts in flight, one step on; Combat calls this for either Character, after the slashes fly. */
  flyKiBlasts(fighter: FighterState, dt: number): MoveResult<Pick<FighterState, "kiBlasts">> {
    if (fighter.kiBlasts.length === 0) return { state: { kiBlasts: fighter.kiBlasts }, events: {} };
    const targets = this.host.targets();
    const obstacle = this.obstacleDistance();
    let hitAt: Vec3 | null = null;
    let burstAt: Vec3 | null = null;
    const flying: KiBlastState[] = [];
    for (const blast of fighter.kiBlasts) {
      const result = stepKiBlast(blast, dt, targets, obstacle);
      if (result.hitId !== null) {
        this.host.hitTarget(result.hitId, getMoveStats("kiBlast").damage);
        hitAt = result.hitAt;
      }
      if (result.burstAt) burstAt = result.burstAt;
      if (result.blast) flying.push(result.blast);
    }
    const events = { ...(hitAt ? { kiBlastHitAt: hitAt } : {}), ...(burstAt ? { kiBlastBurstAt: burstAt } : {}) };
    return { state: { kiBlasts: flying }, events };
  }

  /** The strikes of this step one after another; each sees the Enemies the kick pushed before it. */
  private strikeAll(strikes: readonly SpiritStrike[], yaw: number, pushed: readonly number[]): Struck {
    return strikes.reduce<Struck>((acc, strike) => {
      const result = this.strike(strike, yaw, acc.pushed);
      return { pushed: result.state, struck: [...acc.struck, result.events] };
    }, { pushed, struck: [] });
  }

  /** One strike: it hits every Enemy in the punch's reach. The kick pushes each one away, the others stun. */
  private strike(strike: SpiritStrike, yaw: number, lastBlowPushed: readonly number[]): MoveResult<readonly number[]> {
    const host = this.host;
    const from = host.sim.state.position;
    const facing = cameraForward(yaw);
    // An Enemy still flying from the kick is out of reach until it stands again.
    const ids = punchTargets(from, facing, host.targets()).filter((id) => !lastBlowPushed.includes(id));
    const pushed = ids.map((id) => ({ id, away: flatAwayFrom(from, host.targets().find((t) => t.id === id)?.position, facing) }));
    for (const id of ids) host.hitTarget(id, strike.damage);
    const push = strike.pushDistance;
    let state = lastBlowPushed;
    if (push !== null) {
      for (const { id, away } of pushed) host.knockTarget(id, away, push);
      state = [...lastBlowPushed, ...ids.filter((id) => host.isKnocked(id))];
    } else {
      // Spec 007a-2 criterion 1: a landed strike stuns the Enemy.
      for (const id of ids) host.stunTarget(id, getMoveStats("combo").stunTime);
    }
    return { state, events: { punched: true, punchHit: ids.length > 0, blow: strike.blow } };
  }
}
