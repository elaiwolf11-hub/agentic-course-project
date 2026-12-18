/**
 * Spec 011 behaviour 2: Spirit Warrior's moves, out of the fight as a whole. Spec 007a: his combo and knock-away;
 * spec 007b: his ki, the ki blast and the wave; spec 007c: the feet beam (FeetBeamMove). Combat owns the Enemies and
 * calls in here at the same points of its step as before; the moves reach the Enemies through the FightHost.
 */
import { flatAwayFrom, punchTargets, type Vec3 } from "./attacks";
import type { Aim, CombatEvents, CombatInput } from "./combatTypes";
import { FeetBeamMove } from "./feetBeamMove";
import type { FightHost } from "./fightHost";
import { NO_INPUT, type SimInput } from "./input";
import { fireWave, launchKiBlast, stepKiBlast, type KiBlastState } from "./kiShots";
import { cameraForward } from "./movement";
import { getMoveStats, getSpiritStats } from "./spiritConfig";
import { initialKi, isCharging, stepKi, type KiFired, type KiState } from "./spiritKi";
import { initialSpiritMoves, stepSpiritMoves, type SpiritMovesState, type SpiritStrike } from "./spiritMoves";

/**
 * Spec 007a-2 behaviour 2 (reading 5): how far a Spirit Warrior strike pushes each Enemy it hits, or null when it
 * stuns instead. The knock-away and the finisher keep their push; the last blow of a combo pushes a short way.
 */
export function pushOf(strike: SpiritStrike): number | null {
  if (strike.pushDistance !== null) return strike.pushDistance;
  const stats = getMoveStats("blow");
  return strike.kind === "blow" && strike.blow === stats.blows ? stats.lastBlowPush : null;
}

export class SpiritFighter {
  /** Spec 007a: Spirit Warrior's combo and knock-away cooldown (unused by the Test Character). */
  private spirit: SpiritMovesState = initialSpiritMoves();
  /** Spec 007a-2 reading 6: the Enemies (target ids) still flying from blow 5's short push. */
  private lastBlowPushed: readonly number[] = [];
  /** Spec 007b: Spirit Warrior's ki and the ki blasts in flight. */
  private kiNow: KiState = initialKi();
  private kiBlastList: readonly KiBlastState[] = [];
  private nextKiBlastId = 1;
  private readonly beam: FeetBeamMove;

  constructor(private readonly host: FightHost) {
    this.beam = new FeetBeamMove(host);
  }

  /** Spec 007a: blows in the current combo (F3 `combo: N`). */
  get comboCount(): number {
    return this.spirit.combo.count;
  }

  get ki(): KiState {
    return this.kiNow;
  }

  get kiBlasts(): readonly KiBlastState[] {
    return this.kiBlastList;
  }

  /** Spec 007b reading 14 (debug hook): set Spirit Warrior's ki. */
  setKi(value: number): void {
    this.kiNow = { ...this.kiNow, ki: value };
  }

  /**
   * Spec 007a: Spirit Warrior's blows (LMB) and knock-away (RMB, no crescent); nothing while pinned.
   * Spec 007b: then ki fills (strikes that hit give some), and Q's ki blast and Ctrl + LMB's wave fire if they can.
   * Spec 007b v4 reading 6: Ctrl + RMB has no super in its slot yet, so it is the normal knock-away.
   */
  attack(input: CombatInput, dt: number): Partial<CombatEvents> {
    const canAct = !this.host.sim.state.pinned;
    const still = this.standingStill();
    // Spec 007b v7 reading 2: while charging, no blow and no knock-away come out (the ki moves are held back in stepKi).
    const charging = isCharging({ charge: input.charge === true, still, canAct });
    const melee = { left: input.punch && !charging, right: input.slash && !charging, canAct };
    const { state, strikes } = stepSpiritMoves(this.spirit, melee, dt);
    this.spirit = state;
    this.lastBlowPushed = this.lastBlowPushed.filter((id) => this.host.isKnocked(id));
    const struck = strikes.map((strike) => this.strike(strike, input.yaw));
    const meleeHits = struck.filter((e) => e.punchHit === true).length;
    const kiInput = {
      charge: input.charge === true,
      still,
      canAct,
      blast: input.kiBlast === true,
      wave: input.ctrlLeft === true,
      feetBeam: this.beam.decide(input, canAct && !charging, this.kiNow.ki),
      meleeHits,
    };
    const ki = stepKi(this.kiNow, kiInput, dt);
    this.kiNow = ki.state;
    const blows = struck.reduce<Partial<CombatEvents>>((events, e) => ({ ...events, ...e }), {});
    this.beam.stunBodyHit();
    const beam = this.beam.on ? this.beam.fire(input.aim, input.yaw, dt) : {};
    this.beam.stopWhenEmpty(this.kiNow.ki);
    const broken = this.beam.broken ? { beamBrokenAt: this.host.sim.state.position } : {};
    return { ...blows, ...this.fireKi(ki.fired, input.aim), ...beam, ...broken };
  }

  /**
   * Spec 007c criterion 3 (verify 2, L4): call before the Simulation's step; returns the move keys for it. On the
   * step a feet beam press starts the beam, the push takes over the speed at once (the keys are dropped and the run's
   * speed is stopped), so the run does not carry into the push for that one step.
   */
  beforeStep(move: SimInput, input: CombatInput): SimInput {
    const { sim } = this.host;
    const canAct = !sim.state.pinned;
    const free = canAct && !isCharging({ charge: input.charge === true, still: this.standingStill(), canAct });
    if (!this.beam.starts(input, free, this.kiNow.ki)) return move;
    sim.thrust({ x: 0, y: sim.state.velocity.y, z: 0 });
    return { ...NO_INPUT, yaw: move.yaw };
  }

  /** Spec 007b reading 2: on the ground (or on top of something) and come to a stop. */
  private standingStill(): boolean {
    const { grounded, velocity } = this.host.sim.state;
    return grounded && Math.hypot(velocity.x, velocity.z) < getSpiritStats().kiStillSpeed;
  }

  /** Spec 007b: the ki blast leaves the chest toward the aim; the wave hits at once along the same line. */
  private fireKi(fired: KiFired, aim: Aim): Partial<CombatEvents> {
    if (!fired.blast && !fired.wave) return {};
    const from = this.host.launchPoint();
    const direction = this.host.aimDirection(from, aim);
    let events: Partial<CombatEvents> = {};
    if (fired.blast) {
      this.kiBlastList = [...this.kiBlastList, launchKiBlast(this.nextKiBlastId++, from, direction)];
      events = { kiBlastFired: true };
    }
    if (fired.wave) {
      const beam = fireWave(from, direction, this.host.targets(), this.obstacleDistance());
      if (beam.hitId !== null) this.host.hitTarget(beam.hitId, getMoveStats("wave").damage);
      events = { ...events, wave: { from, to: beam.end, hit: beam.hitId !== null } };
    }
    return events;
  }

  private obstacleDistance(): (from: Vec3, direction: Vec3, max: number) => number {
    return (from, direction, max) => this.host.sim.freeDistance(from, direction, max);
  }

  /** The ki blasts in flight, one step on; Combat calls this for either Character, after the slashes fly. */
  flyKiBlasts(dt: number): Partial<CombatEvents> {
    if (this.kiBlastList.length === 0) return {};
    const targets = this.host.targets();
    const obstacle = this.obstacleDistance();
    let hitAt: Vec3 | null = null;
    let burstAt: Vec3 | null = null;
    const flying: KiBlastState[] = [];
    for (const blast of this.kiBlastList) {
      const result = stepKiBlast(blast, dt, targets, obstacle);
      if (result.hitId !== null) {
        this.host.hitTarget(result.hitId, getMoveStats("kiBlast").damage);
        hitAt = result.hitAt;
      }
      if (result.burstAt) burstAt = result.burstAt;
      if (result.blast) flying.push(result.blast);
    }
    this.kiBlastList = flying;
    return { ...(hitAt ? { kiBlastHitAt: hitAt } : {}), ...(burstAt ? { kiBlastBurstAt: burstAt } : {}) };
  }

  /** One blow or knock-away: it hits every Enemy in the punch's reach; the knock-away also pushes each one away. */
  private strike(strike: SpiritStrike, yaw: number): Partial<CombatEvents> {
    const host = this.host;
    const from = host.sim.state.position;
    const facing = cameraForward(yaw);
    // Spec 007a-2 reading 6: an Enemy still flying from blow 5's push is out of reach until it stands again.
    const ids = punchTargets(from, facing, host.targets()).filter((id) => !this.lastBlowPushed.includes(id));
    const pushed = ids.map((id) => ({ id, away: flatAwayFrom(from, host.targets().find((t) => t.id === id)?.position, facing) }));
    for (const id of ids) host.hitTarget(id, strike.damage);
    const push = pushOf(strike);
    if (push !== null) {
      for (const { id, away } of pushed) host.knockTarget(id, away, push);
      if (strike.kind === "blow") this.lastBlowPushed = [...this.lastBlowPushed, ...ids.filter((id) => host.isKnocked(id))];
    } else {
      // Spec 007a-2 criterion 1: a landed blow stuns the Enemy.
      for (const id of ids) host.stunTarget(id, getMoveStats("blow").stunTime);
    }
    const punchHit = ids.length > 0;
    if (strike.kind === "blow") return { punched: true, punchHit, blow: strike.blow ?? 0 };
    return strike.finisher ? { punchHit, knockAway: true, finisher: true } : { punchHit, knockAway: true };
  }

  /** After Run over, as before 011: the combo, the ki, the blasts in flight and the feet beam start afresh (blow 5's pushed list and the blast ids stay). */
  runOverReset(): void {
    this.spirit = initialSpiritMoves();
    this.kiNow = initialKi();
    this.kiBlastList = [];
    this.beam.runOverReset();
  }
}
