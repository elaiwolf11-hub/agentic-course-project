/**
 * Spec 008a behaviour 1: the stickman behind the figure interface. It shows the move the game reports, with no timers
 * of its own, in the same poses as 007d.
 */
import type { Vec3 } from "../sim/attacks";
import { landingPose, type CharacterMove, type CharacterMoveName } from "../sim/characterMove";
import { RUN_SPEED } from "../sim/config";
import type { FigureSpec } from "../sim/figureSpec";
import type { CharacterFigure } from "./figure";
import { posePressed, posePunch, posePunchLeft, posePush, poseSuperman, poseWalk, type Stickman } from "./stickman";

/** How far the walk swing advances per metre walked (as in 007d). */
const WALK_PHASE_PER_METRE = 2.2;

export class StickmanFigure implements CharacterFigure {
  readonly leansInFlight = false;
  private walkPhase = 0;

  constructor(
    readonly stickman: Stickman,
    readonly spec: FigureSpec,
  ) {
    stickman.group.rotation.order = "YXZ"; // turn to the heading first, then lean forward along it
  }

  get root(): Stickman["group"] {
    return this.stickman.group;
  }

  place(centre: Vec3, heading: number, lean: number): void {
    this.root.position.set(centre.x, centre.y, centre.z);
    this.root.rotation.y = heading;
    this.root.rotation.x = -lean;
  }

  /** The stickman's beam is drawn as before 008d (spec 008d reading 14). */
  feetBeamStart(): null {
    return null;
  }

  show(move: CharacterMove, groundSpeed: number, dt: number): void {
    const st = this.stickman;
    if (move.name !== "superman") this.walkPhase += groundSpeed * dt * WALK_PHASE_PER_METRE; // 007d v6, ruling L1
    poseWalk(st, this.walkPhase, Math.min(1, groundSpeed / RUN_SPEED));
    this.pose(move.name, move.progress);
  }

  private pose(name: CharacterMoveName, progress: number | null): void {
    const st = this.stickman;
    switch (name) {
      case "swing":
      case "liver":
      case "elbow":
      case "kick":
        this.pose(landingPose({ name, progress: progress ?? 0 }) ?? "none", null);
        break;
      case "pinned":
        posePressed(st, this.spec.height);
        break;
      case "superman":
        poseSuperman(st);
        break;
      case "push":
        posePush(st);
        break;
      case "punch-left":
        posePunchLeft(st, 1);
        break;
      case "punch-right":
        posePunch(st, 1);
        break;
      case "none":
        break;
      default:
        name satisfies never; // a move name this figure forgets does not compile
    }
  }
}
