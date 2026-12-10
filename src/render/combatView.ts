/**
 * Spec 004 on screen: the health bar, Run over and paused-spawn labels, the Brute, attack poses and effects. Spec 005 item 9: the pinned pose.
 * Spec 006: the Ninja, its hook line, its shurikens and the "Ninja spawns: paused" label.
 */
import * as THREE from "three";
import type { Vec3 } from "../sim/attacks";
import type { Combat, CombatEvents } from "../sim/combat";
import { BODY_HEIGHT, RUN_SPEED } from "../sim/config";
import { BruteFigure } from "./bruteFigure";
import { CombatEffects } from "./combatEffects";
import { HealthHud, type HealthHudElements } from "./healthHud";
import { NinjaFigure } from "./ninjaFigure";
import { ShurikenMeshes } from "./shurikenMeshes";
import { posePressed, posePunch, posePunchLeft, posePush, poseSuperman, poseWalk, PRESSED_SQUASH, type Stickman } from "./stickman";

/** After an attack the Character turns to where the camera looks for this long, in seconds. */
const FACE_AIM_SECONDS = 0.4;
const PUNCH_SHOW_SECONDS = 0.15;
const WALK_PHASE_PER_METRE = 2.2;

export interface CombatViewElements {
  readonly health: HealthHudElements;
  readonly runOver: HTMLElement;
  readonly spawnPaused: HTMLElement;
  readonly ninjaSpawnPaused: HTMLElement;
}

export class CombatView {
  private readonly hud: HealthHud;
  private readonly brute: BruteFigure;
  private readonly effects: CombatEffects;
  private readonly ninja: NinjaFigure;
  private readonly shurikens: ShurikenMeshes;
  private faceAimLeft = 0;
  private punchShowLeft = 0;
  /** Spec 007a: even combo blows punch with the left arm; the knock-away shows the push pose. */
  private leftArmPunch = false;
  private pushShowLeft = 0;
  private walkPhase = 0;

  constructor(
    scene: THREE.Scene,
    private readonly character: Stickman,
    private readonly el: CombatViewElements,
    characterName: string, // spec 007a-0: Spirit Warrior or the Test Character
  ) {
    this.hud = new HealthHud(el.health, characterName);
    this.brute = new BruteFigure(scene);
    this.effects = new CombatEffects(scene);
    this.ninja = new NinjaFigure(scene);
    this.shurikens = new ShurikenMeshes(scene);
  }

  /** Reacts to one step's events (several steps can run per frame). */
  onEvents(events: CombatEvents, bruteAt: Vec3 | null): void {
    if (events.punched || events.slashLaunched || events.knockAway || events.kiBlastFired || events.wave) this.faceAimLeft = FACE_AIM_SECONDS;
    // Spec 007b: the ki blast leaves one hand, the wave both (the same poses as a punch and the knock-away).
    if (events.kiBlastFired) this.punchShowLeft = PUNCH_SHOW_SECONDS;
    if (events.wave) this.pushShowLeft = PUNCH_SHOW_SECONDS;
    if (events.kiBlastHitAt) this.effects.flash(events.kiBlastHitAt);
    if (events.wave?.hit) this.effects.flash(events.wave.to);
    if (events.punched) {
      this.punchShowLeft = PUNCH_SHOW_SECONDS;
      this.leftArmPunch = events.blow !== undefined && events.blow % 2 === 0;
    }
    if (events.knockAway) this.pushShowLeft = PUNCH_SHOW_SECONDS;
    if (events.punchHit && bruteAt) this.effects.flash(bruteAt);
    if (events.slashHitAt) this.effects.flash(events.slashHitAt);
    if (events.bruteSpawned) this.brute.newBrute();
    if (events.struck) this.brute.showStrike(events.struckUp);
    if (events.shockwave) this.effects.shockwave(events.shockwave.position, events.shockwave.cameraShake);
    if (events.ninjaSpawned) this.ninja.newNinja();
    if (events.shurikenThrown) this.ninja.showThrow();
    if (events.assassinationHit) {
      const at = this.character.group.position;
      this.effects.flash({ x: at.x, y: at.y, z: at.z });
    }
  }

  /** True while the Character should face the camera's direction instead of where it moves. */
  get facingAim(): boolean {
    return this.faceAimLeft > 0;
  }

  /** Draws one frame and returns the camera shake offset to add to the camera. `pinned`: the Character is pinned under the Brute. */
  draw(
    combat: Combat,
    previousBrute: Vec3 | null,
    alpha: number,
    camera: THREE.Camera,
    dt: number,
    speed: number,
    pinned: boolean,
    previousNinja: Vec3 | null = null,
    flying = false,
  ): THREE.Vector3 {
    this.faceAimLeft = Math.max(0, this.faceAimLeft - dt);
    this.punchShowLeft = Math.max(0, this.punchShowLeft - dt);
    this.pushShowLeft = Math.max(0, this.pushShowLeft - dt);
    this.poseCharacter(speed, dt, pinned, flying);
    this.hud.render(combat.health.hp, combat.health.maxHp, combat.recentDamage);
    this.el.runOver.hidden = !combat.runOver;
    this.el.spawnPaused.hidden = !combat.spawnPaused;
    // Pinned, the Character's head is drawn lower; the Brute sits that much lower so they still touch.
    const sink = pinned ? (1 - PRESSED_SQUASH) * BODY_HEIGHT : 0;
    this.brute.update(combat.brute, previousBrute, alpha, this.character.group.position, camera, dt, sink);
    this.el.ninjaSpawnPaused.hidden = !combat.ninjaSpawnPaused;
    this.ninja.update(combat.ninja, previousNinja, alpha, this.character.group.position, camera, dt);
    this.shurikens.show(combat.shurikens, dt);
    this.effects.showSlashes(combat.slashes);
    return this.effects.update(dt);
  }

  /** `flying`: the feet beam flies Spirit Warrior (spec 007d v6, ruling L1: the superman pose, no walking steps). */
  private poseCharacter(speed: number, dt: number, pinned: boolean, flying: boolean): void {
    if (!flying) this.walkPhase += speed * dt * WALK_PHASE_PER_METRE;
    poseWalk(this.character, this.walkPhase, Math.min(1, speed / RUN_SPEED));
    if (pinned) posePressed(this.character, BODY_HEIGHT);
    else if (flying) poseSuperman(this.character);
    else if (this.pushShowLeft > 0) posePush(this.character);
    else if (this.punchShowLeft > 0 && this.leftArmPunch) posePunchLeft(this.character, 1);
    else if (this.punchShowLeft > 0) posePunch(this.character, 1);
  }
}
