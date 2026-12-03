/**
 * Spec 006 on screen: the Ninja's near-black stickman, its health bar, its grappling line while it pulls,
 * a lean while it lunges and a throwing arm when a shuriken leaves its hand.
 */
import * as THREE from "three";
import type { Vec3 } from "../sim/attacks";
import { NINJA } from "../sim/enemies/ninjaTuning";
import type { NinjaView } from "../sim/ninjaFight";
import { createStickman, poseCrouch, posePunch, poseReachUpWindUp, poseWalk, type Stickman } from "./stickman";

const BAR_WIDTH = 1.0;
const BAR_HEIGHT = 0.14;
const BAR_GAP = 0.3;
const BAR_BACK_COLOR = 0x1a1a1a;
const BAR_FILL_COLOR = 0xd9483b;
const HOOK_COLOR = 0xe8e8e8;
const THROW_SHOW_SECONDS = 0.2;
const WALK_PHASE_PER_METRE = 2.2;
const LUNGE_LEAN = 0.5;
const HIDING_CROUCH = 0.4;

export class NinjaFigure {
  private readonly figure: Stickman;
  private readonly bar = new THREE.Group();
  private readonly barFill: THREE.Mesh;
  private readonly hook: THREE.Line;
  private throwShow = 0;
  private walkPhase = 0;
  private lastDrawn: THREE.Vector3 | null = null;

  constructor(private readonly scene: THREE.Scene) {
    this.figure = createStickman(NINJA.height, NINJA.color);
    this.figure.group.traverse((o) => {
      o.castShadow = true;
    });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(BAR_WIDTH, BAR_HEIGHT), new THREE.MeshBasicMaterial({ color: BAR_BACK_COLOR }));
    const fillGeometry = new THREE.PlaneGeometry(BAR_WIDTH, BAR_HEIGHT * 0.7);
    fillGeometry.translate(BAR_WIDTH / 2, 0, 0.001); // grow from the left edge
    this.barFill = new THREE.Mesh(fillGeometry, new THREE.MeshBasicMaterial({ color: BAR_FILL_COLOR }));
    this.barFill.position.x = -BAR_WIDTH / 2;
    this.bar.add(back, this.barFill);
    this.bar.position.y = NINJA.height / 2 + BAR_GAP;
    this.figure.group.add(this.bar);
    const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    this.hook = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: HOOK_COLOR }));
    this.hook.frustumCulled = false;
  }

  /** A different Ninja from now on. */
  newNinja(): void {
    this.lastDrawn = null;
    this.throwShow = 0;
  }

  showThrow(): void {
    this.throwShow = THROW_SHOW_SECONDS;
  }

  /** Draws the Ninja between its last two positions, facing `player`; hides it (and its line) when there is none. */
  update(ninja: NinjaView | null, previous: Vec3 | null, alpha: number, player: Vec3, camera: THREE.Camera, dt: number): void {
    if (!ninja) {
      this.scene.remove(this.figure.group, this.hook);
      this.lastDrawn = null;
      return;
    }
    if (!this.figure.group.parent) this.scene.add(this.figure.group);
    const from = previous ?? ninja.position;
    const g = this.figure.group;
    g.position.set(
      from.x + (ninja.position.x - from.x) * alpha,
      from.y + (ninja.position.y - from.y) * alpha,
      from.z + (ninja.position.z - from.z) * alpha,
    );
    g.rotation.set(0, Math.atan2(-(player.x - g.position.x), -(player.z - g.position.z)), 0);
    this.pose(ninja, dt);
    this.barFill.scale.x = Math.max(0.0001, ninja.hp / ninja.maxHp);
    // The bar always faces the camera: undo the body's turn, then take the camera's.
    this.bar.quaternion.copy(g.quaternion).invert().multiply(camera.quaternion);
    this.drawHook(ninja);
  }

  private pose(ninja: NinjaView, dt: number): void {
    const moved = this.lastDrawn ? this.lastDrawn.distanceTo(this.figure.group.position) : 0;
    this.lastDrawn = this.figure.group.position.clone();
    this.walkPhase += moved * WALK_PHASE_PER_METRE;
    this.throwShow = Math.max(0, this.throwShow - dt);
    const speed = dt > 0 ? moved / dt : 0;
    poseWalk(this.figure, this.walkPhase, Math.min(1, speed / NINJA.speed));
    if (ninja.state === "assassinating") {
      posePunch(this.figure, 1);
      this.figure.group.rotateX(-LUNGE_LEAN);
    } else if (this.throwShow > 0) posePunch(this.figure, 1);
    else if (ninja.state === "wall-running" || ninja.state === "grappling") poseReachUpWindUp(this.figure, 1, NINJA.height);
    else if (ninja.state === "hiding") poseCrouch(this.figure, HIDING_CROUCH, NINJA.height);
  }

  private drawHook(ninja: NinjaView): void {
    const line = ninja.hookLine;
    if (!line) {
      this.scene.remove(this.hook);
      return;
    }
    if (!this.hook.parent) this.scene.add(this.hook);
    const positions = this.hook.geometry.getAttribute("position") as THREE.BufferAttribute;
    positions.setXYZ(0, line.from.x, line.from.y, line.from.z);
    positions.setXYZ(1, line.to.x, line.to.y, line.to.z);
    positions.needsUpdate = true;
  }
}
