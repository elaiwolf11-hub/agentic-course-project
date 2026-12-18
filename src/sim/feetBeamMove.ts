/**
 * Spec 011 behaviour 2: the feet beam's state and its reset in one class, next to the body hits it drives.
 * The pure rules are in feetBeam.ts; this class keeps what changes from step to step and pushes Spirit Warrior.
 */
import { BODY_HEIGHT } from "./config";
import type { Aim, CombatEvents, CombatInput } from "./combatTypes";
import { BodyHits } from "./bodyHit";
import { beamSpeed, beamTouches, feetBeamDirection, nextBeamOn, pressedAgainstWall, stepBeamHits } from "./feetBeam";
import type { FightHost } from "./fightHost";
import { cameraForward } from "./movement";
import { getMoveStats } from "./spiritConfig";

export class FeetBeamMove {
  /** Spec 007c v3: the feet beam fires, the seconds until each touched Enemy's next hit, and the throws seen so far. */
  private beamOn = false;
  private beamTimers: ReadonlyMap<number, number> = new Map();
  /** Spec 007d v2: seconds this press of the feet beam has been held, for its speed. */
  private beamHeld = 0;
  private readonly bodyHits = new BodyHits();
  private beamBroken = false;
  private throwsSeen = 0;

  constructor(private readonly host: FightHost) {}

  get on(): boolean {
    return this.beamOn;
  }

  /** v8 (N2 C): an Enemy landed a hit while the beam fired, which ended it this step. */
  get broken(): boolean {
    return this.beamBroken;
  }

  /** Spec 007c criterion 3 (verify 2, L4): a feet beam press starts the beam on the coming step. */
  starts(input: CombatInput, free: boolean, ki: number): boolean {
    const thrown = this.host.sim.throws !== this.throwsSeen;
    const control = { pressed: input.feetBeamPressed === true, held: input.feetBeamHeld === true, free, ki, thrown };
    return !this.beamOn && nextBeamOn(false, control);
  }

  /** Spec 007c v3 readings 5 and 6: whether the feet beam fires this step. */
  decide(input: CombatInput, free: boolean, ki: number): boolean {
    const thrown = this.host.sim.throws !== this.throwsSeen;
    this.throwsSeen = this.host.sim.throws;
    this.beamBroken = this.beamOn && thrown; // v8 (N2 C): an Enemy landed first; the flash shows on Spirit Warrior
    const pressed = input.feetBeamPressed === true;
    this.beamOn = nextBeamOn(this.beamOn, { pressed, held: input.feetBeamHeld === true, free, ki, thrown });
    if (!this.beamOn) {
      this.beamTimers = new Map();
      this.beamHeld = 0;
      this.bodyHits.endPress(); // spec 007c v6 reading 14: one body hit per Enemy per press
    }
    return this.beamOn;
  }

  /** Spec 007d ruling D13: stun the body-hit Enemies that still move, and those that landed from the throw. */
  stunBodyHit(): void {
    const targets = this.host.targets();
    for (const id of this.bodyHits.stillMoving(targets, (id) => this.host.isStunned(id))) this.host.stunTarget(id, getMoveStats("bodyHit").stun);
    for (const id of this.bodyHits.landed((id) => this.host.isKnocked(id), targets)) this.host.stunTarget(id, getMoveStats("bodyHit").stun);
  }

  /** Reading 5: the step that empties the ki still pushes; then the beam stops until a new press. */
  stopWhenEmpty(ki: number): void {
    if (ki <= 0) this.beamOn = false;
  }

  /**
   * Spec 007c v3 readings 2, 3 and 7: the push along the aim (lifted on the ground) for the next step, and the beam
   * from the feet the other way, up to its length or the Stage, hurting every Enemy it touches (no push, stun or ki).
   */
  fire(aim: Aim, yaw: number, dt: number): Partial<CombatEvents> {
    const { sim } = this.host;
    const { position, grounded } = sim.state;
    // W10 and D1: an Enemy nearer the camera than Spirit Warrior's chest does not take the push's aim.
    const lifted = feetBeamDirection(this.host.aimDirection(this.host.launchPoint(), aim, true), grounded, cameraForward(yaw));
    const direction = pressedAgainstWall(lifted, grounded, (heading, max) => sim.freeDistance(position, heading, max));
    const speed = beamSpeed(this.beamHeld);
    this.beamHeld += dt;
    sim.thrust({ x: direction.x * speed, y: direction.y * speed, z: direction.z * speed });
    const feet = { x: position.x, y: position.y - BODY_HEIGHT / 2, z: position.z };
    const back = { x: -direction.x, y: -direction.y, z: -direction.z };
    const stats = getMoveStats("feetBeam");
    const length = sim.freeDistance(feet, back, stats.length);
    const { timers, hits } = stepBeamHits(this.beamTimers, beamTouches(feet, back, length, this.host.targets()), dt);
    this.beamTimers = timers;
    for (const id of hits) this.host.hitTarget(id, stats.damage);
    const blows = this.bodyHits.hit(position, direction, speed, this.host.targets());
    for (const blow of blows) {
      this.host.hitTarget(blow.id, blow.damage);
      this.host.knockTarget(blow.id, blow.away, blow.distance, blow.lift);
    }
    const to = { x: feet.x + back.x * length, y: feet.y + back.y * length, z: feet.z + back.z * length };
    const shown = blows.length > 0 ? { bodyHitAt: blows[0].at } : {};
    return { feetBeam: { from: feet, to, hits: hits.length, direction }, ...shown };
  }

  /** After Run over, as before 011: the beam stops and its hits are forgotten; held time, break and throws stay. */
  runOverReset(): void {
    this.beamOn = false;
    this.beamTimers = new Map();
    this.bodyHits.reset();
  }
}
