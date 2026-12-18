/**
 * Spec 011 behaviour 2: the feet beam's steps in one class, next to the body hits it drives.
 * The pure rules are in feetBeam.ts; this class pushes Spirit Warrior. Spec 012: what changes from step to step lives in
 * the fighter's record (its beam and body hits); each step reads them and gives back new ones, and the class holds
 * only the FightHost.
 */
import { BODY_HEIGHT } from "./config";
import type { Aim, CombatInput } from "./combatTypes";
import { endPress, hitBodies, initialBodyHits, landedBodies, stillMovingBodies } from "./bodyHit";
import { beamSpeed, beamTouches, feetBeamDirection, nextBeamOn, pressedAgainstWall, stepBeamHits } from "./feetBeam";
import type { FightHost } from "./fightHost";
import type { MoveResult } from "./fighterState";
import { startsAfresh, type FighterValues, type ValuesOf } from "./fighterValues";
import { cameraForward } from "./movement";
import { getMoveStats } from "./spiritConfig";

/** Spec 007c v3 and 007d v2: the feet beam. */
interface FeetBeamState {
  /** The feet beam fires. */
  readonly on: boolean;
  /** Seconds until each touched Enemy's next hit. */
  readonly timers: ReadonlyMap<number, number>;
  /** Spec 007d v2: seconds this press of the feet beam has been held, for its speed. */
  readonly held: number;
  /** v8 (N2 C): an Enemy landed a hit while the beam fired, which ended it this step. */
  readonly broken: boolean;
  /** The Simulation's throw count at the last look. */
  readonly throwsSeen: number;
}

/**
 * Spec 013: the feet beam's values in the fighter's record. Run over stops the beam and forgets its hits; its held
 * time, break and throws seen are kept (spec 012 reading 1).
 */
export const BEAM_VALUES = {
  beam: {
    start: (): FeetBeamState => ({ on: false, timers: new Map(), held: 0, broken: false, throwsSeen: 0 }),
    afterRunOver: (beam: FeetBeamState): FeetBeamState => ({ ...beam, on: false, timers: new Map() }),
  },
  bodyHits: startsAfresh(initialBodyHits),
} satisfies FighterValues;

/** Spec 012: the part of a fighter's record the feet beam changes. */
type BeamPart = ValuesOf<typeof BEAM_VALUES>;

export class FeetBeamMove {
  constructor(private readonly host: FightHost) {}

  /** Spec 007c criterion 3 (verify 2, L4): a feet beam press starts the beam on the coming step. */
  starts(part: BeamPart, input: CombatInput, free: boolean, ki: number): boolean {
    const thrown = this.host.sim.throws !== part.beam.throwsSeen;
    const control = { pressed: input.feetBeamPressed === true, held: input.feetBeamHeld === true, free, ki, thrown };
    return !part.beam.on && nextBeamOn(false, control);
  }

  /** Spec 007c v3 readings 5 and 6: whether the feet beam fires this step (the new `beam.on`). */
  decide(part: BeamPart, input: CombatInput, free: boolean, ki: number): BeamPart {
    const { beam } = part;
    const thrown = this.host.sim.throws !== beam.throwsSeen;
    const throwsSeen = this.host.sim.throws;
    const broken = beam.on && thrown; // v8 (N2 C): an Enemy landed first; the flash shows on Spirit Warrior
    const pressed = input.feetBeamPressed === true;
    const on = nextBeamOn(beam.on, { pressed, held: input.feetBeamHeld === true, free, ki, thrown });
    if (on) return { beam: { ...beam, on, broken, throwsSeen }, bodyHits: part.bodyHits };
    // Spec 007c v6 reading 14: one body hit per Enemy per press.
    return { beam: { ...beam, on, broken, throwsSeen, timers: new Map(), held: 0 }, bodyHits: endPress(part.bodyHits) };
  }

  /** Spec 007d ruling D13: stun the body-hit Enemies that still move, and those that landed from the throw. */
  stunBodyHit(part: BeamPart): BeamPart {
    const targets = this.host.targets();
    const still = stillMovingBodies(part.bodyHits, targets, (id) => this.host.isStunned(id));
    for (const id of still.moving) this.host.stunTarget(id, getMoveStats("bodyHit").stun);
    const down = landedBodies(still.state, (id) => this.host.isKnocked(id), targets);
    for (const id of down.landed) this.host.stunTarget(id, getMoveStats("bodyHit").stun);
    return { beam: part.beam, bodyHits: down.state };
  }

  /** Reading 5: the step that empties the ki still pushes; then the beam stops until a new press. */
  stopWhenEmpty(part: BeamPart, ki: number): BeamPart {
    return { beam: ki <= 0 ? { ...part.beam, on: false } : part.beam, bodyHits: part.bodyHits };
  }

  /**
   * Spec 007c v3 readings 2, 3 and 7: the push along the aim (lifted on the ground) for the next step, and the beam
   * from the feet the other way, up to its length or the Stage, hurting every Enemy it touches (no push, stun or ki).
   */
  fire(part: BeamPart, aim: Aim, yaw: number, dt: number): MoveResult<BeamPart> {
    const { sim } = this.host;
    const { position, grounded } = sim.state;
    // W10 and D1: an Enemy nearer the camera than Spirit Warrior's chest does not take the push's aim.
    const lifted = feetBeamDirection(this.host.aimDirection(this.host.launchPoint(), aim, true), grounded, cameraForward(yaw));
    const direction = pressedAgainstWall(lifted, grounded, (heading, max) => sim.freeDistance(position, heading, max));
    const speed = beamSpeed(part.beam.held);
    sim.thrust({ x: direction.x * speed, y: direction.y * speed, z: direction.z * speed });
    const feet = { x: position.x, y: position.y - BODY_HEIGHT / 2, z: position.z };
    const back = { x: -direction.x, y: -direction.y, z: -direction.z };
    const stats = getMoveStats("feetBeam");
    const length = sim.freeDistance(feet, back, stats.length);
    const { timers, hits } = stepBeamHits(part.beam.timers, beamTouches(feet, back, length, this.host.targets()), dt);
    for (const id of hits) this.host.hitTarget(id, stats.damage);
    const body = hitBodies(part.bodyHits, position, direction, speed, this.host.targets());
    for (const blow of body.blows) {
      this.host.hitTarget(blow.id, blow.damage);
      this.host.knockTarget(blow.id, blow.away, blow.distance, blow.lift);
    }
    const to = { x: feet.x + back.x * length, y: feet.y + back.y * length, z: feet.z + back.z * length };
    const shown = body.blows.length > 0 ? { bodyHitAt: body.blows[0].at } : {};
    const state: BeamPart = { beam: { ...part.beam, held: part.beam.held + dt, timers }, bodyHits: body.state };
    return { state, events: { feetBeam: { from: feet, to, hits: hits.length, direction }, ...shown } };
  }
}
