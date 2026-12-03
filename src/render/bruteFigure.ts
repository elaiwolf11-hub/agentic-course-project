/**
 * Spec 004 items 9, 12 and 14: the Brute's stickman, its health bar over its head, and its visible wind-up.
 * Spec 005 items 4, 9 and 11: the leap crouch, and the reach-up punch's wind-up and strike.
 */
import * as THREE from "three";
import type { Vec3 } from "../sim/attacks";
import type { BruteView } from "../sim/combat";
import { BRUTE } from "../sim/enemies/bruteTuning";
import { createStickman, poseCrouch, posePunch, posePunchUp, poseReachUpWindUp, poseWalk, poseWindUp, type Stickman } from "./stickman";

const BAR_WIDTH = 1.6;
const BAR_HEIGHT = 0.18;
const BAR_GAP = 0.35;
const BAR_BACK_COLOR = 0x1a1a1a;
const BAR_FILL_COLOR = 0xd9483b;
const WIND_UP_GLOW = new THREE.Color(0xff5a1f);
/** Seconds the arm stays thrust out after a strike. */
const STRIKE_SHOW_SECONDS = 0.25;
const WALK_PHASE_PER_METRE = 1.6;

export class BruteFigure {
  private readonly figure: Stickman;
  private readonly bar = new THREE.Group();
  private readonly barFill: THREE.Mesh;
  private strikeShow = 0;
  /** The strike being shown is the reach-up punch (straight up), not the forward one. */
  private strikeUp = false;
  private lastState: BruteView["state"] | null = null;
  private walkPhase = 0;
  private lastDrawn: THREE.Vector3 | null = null;

  constructor(private readonly scene: THREE.Scene) {
    this.figure = createStickman(BRUTE.height, BRUTE.color);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(BAR_WIDTH, BAR_HEIGHT), new THREE.MeshBasicMaterial({ color: BAR_BACK_COLOR }));
    const fillGeometry = new THREE.PlaneGeometry(BAR_WIDTH, BAR_HEIGHT * 0.7);
    fillGeometry.translate(BAR_WIDTH / 2, 0, 0.001); // grow from the left edge
    this.barFill = new THREE.Mesh(fillGeometry, new THREE.MeshBasicMaterial({ color: BAR_FILL_COLOR }));
    this.barFill.position.x = -BAR_WIDTH / 2;
    this.bar.add(back, this.barFill);
    this.bar.position.y = BRUTE.height / 2 + BAR_GAP;
    this.figure.group.add(this.bar);
  }

  /** A different Brute from now on: forget the last one's walk and strike. */
  newBrute(): void {
    this.lastDrawn = null;
    this.strikeShow = 0;
    this.lastState = null;
  }

  /** The strike landed this step: show the arm thrust (straight up when it was winding up the reach-up punch). */
  showStrike(): void {
    this.strikeShow = STRIKE_SHOW_SECONDS;
    this.strikeUp = this.lastState === "noticing";
  }

  /**
   * Draws the Brute between its last two positions (`alpha` 0 to 1), facing `player`; hides it when there is none.
   * `sink` lowers it by that many metres (it sits on a Character drawn pressed down).
   */
  update(brute: BruteView | null, previous: Vec3 | null, alpha: number, player: Vec3, camera: THREE.Camera, dt: number, sink = 0): void {
    if (!brute) {
      this.scene.remove(this.figure.group);
      this.lastDrawn = null;
      return;
    }
    if (!this.figure.group.parent) this.scene.add(this.figure.group);
    const from = previous ?? brute.position;
    const g = this.figure.group;
    g.position.set(
      from.x + (brute.position.x - from.x) * alpha,
      from.y + (brute.position.y - from.y) * alpha - sink,
      from.z + (brute.position.z - from.z) * alpha,
    );
    g.rotation.y = Math.atan2(-(player.x - g.position.x), -(player.z - g.position.z));
    this.pose(brute, dt);
    this.barFill.scale.x = Math.max(0.0001, brute.hp / brute.maxHp);
    // The bar always faces the camera: undo the body's turn, then take the camera's.
    this.bar.quaternion.copy(g.quaternion).invert().multiply(camera.quaternion);
  }

  private pose(brute: BruteView, dt: number): void {
    const moved = this.lastDrawn ? this.lastDrawn.distanceTo(this.figure.group.position) : 0;
    this.lastDrawn = this.figure.group.position.clone();
    this.walkPhase += moved * WALK_PHASE_PER_METRE;
    this.strikeShow = Math.max(0, this.strikeShow - dt);
    const speed = dt > 0 ? moved / dt : 0;
    poseWalk(this.figure, this.walkPhase, Math.min(1, speed / BRUTE.speed));
    this.lastState = brute.state;
    if (brute.state === "winding up") poseWindUp(this.figure, brute.windUp);
    else if (brute.state === "noticing") poseReachUpWindUp(this.figure, brute.windUp, BRUTE.height);
    else if (this.strikeShow > 0 && this.strikeUp) posePunchUp(this.figure);
    else if (this.strikeShow > 0) posePunch(this.figure, 1);
    else if (brute.state === "leaping") poseCrouch(this.figure, 1, BRUTE.height);
    const glow = brute.state === "winding up" || brute.state === "noticing" ? brute.windUp : 0;
    for (const m of this.figure.materials) m.emissive.copy(WIND_UP_GLOW).multiplyScalar(glow * 0.8);
  }
}
