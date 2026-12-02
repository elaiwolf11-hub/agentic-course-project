/**
 * A scripted player for the Test Course tests: it drives the real simulation with key presses only,
 * the same way a person would, and tracks the course timer with the game's own advanceCourse.
 */
import { BODY_HEIGHT, FIXED_DT, type ObstacleSpec } from "../src/sim/config";
import { advanceCourse, initialCourseProgress, type CourseProgress } from "../src/sim/course";
import type { Simulation } from "../src/sim/simulation";
import type { SimInput } from "../src/sim/input";
import { input } from "./helpers";

/** Stop pushing forward this close to the target centre, so the Character does not overrun it. */
const ARRIVE_RADIUS = 0.4;
/** Give up on a leg after this much game time. */
const LEG_TIMEOUT = 8;
/** How close the feet must be to a top to count as standing on it. */
const TOP_TOLERANCE = 0.15;
/** Air time before a touch-down counts as the landing (skips the step of leaving the ground). */
const MIN_AIR_TIME = 0.1;
/** Below this distance to the target centre the direction to it is undefined; keep the last heading. */
const MIN_STEER_DISTANCE = 1e-6;

export interface Leg {
  readonly target: ObstacleSpec;
  /** The platform the leg starts on, or null for open ground. */
  readonly from: ObstacleSpec | null;
  /**
   * When to jump. From a platform: the centre's distance before the edge along the run (negative means
   * past the edge, inside the edge grace window). From open ground: the distance to the target's footprint.
   */
  readonly jumpLead: number;
  /** Air jump once the vertical speed drops to this (m/s); undefined means no air jump. */
  readonly airJumpAtVy?: number;
  /** Dash this many seconds after leaving the ground; undefined means no dash. */
  readonly dashAfter?: number;
  /** Direction to run in (default: toward the target centre). */
  readonly heading?: { readonly x: number; readonly z: number };
}

export interface LegResult {
  readonly landed: boolean;
  readonly seconds: number;
  /** Farthest the centre got along the heading while the feet were still at or above the target top. */
  readonly bestReach: number;
}

function insideFootprint(x: number, z: number, o: ObstacleSpec): boolean {
  return Math.abs(x - o.x) <= o.width / 2 && Math.abs(z - o.z) <= o.depth / 2;
}

function footprintDistance(x: number, z: number, o: ObstacleSpec): number {
  const dx = Math.max(0, Math.abs(x - o.x) - o.width / 2);
  const dz = Math.max(0, Math.abs(z - o.z) - o.depth / 2);
  return Math.hypot(dx, dz);
}

/** Camera yaw that makes "forward" point along (dx, dz). See cameraForward: (-sin, -cos). */
export function yawToward(dx: number, dz: number): number {
  return Math.atan2(-dx, -dz);
}

export class Pilot {
  progress: CourseProgress;
  seconds = 0;

  constructor(
    readonly sim: Simulation,
    best: number | null = null,
  ) {
    this.progress = initialCourseProgress(best);
  }

  get feet(): number {
    return this.sim.state.position.y - BODY_HEIGHT / 2;
  }

  step(inp: SimInput): void {
    this.sim.step(inp, FIXED_DT);
    this.progress = advanceCourse(this.progress, this.sim.state, FIXED_DT);
    this.seconds += FIXED_DT;
  }

  idle(seconds: number): void {
    for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) this.step(input());
  }

  standingOn(o: ObstacleSpec): boolean {
    const { x, z } = this.sim.state.position;
    return this.sim.state.grounded && insideFootprint(x, z, o) && Math.abs(this.feet - o.height) < TOP_TOLERANCE;
  }

  /** Walks on the same level to (x, z) and stops there. */
  walkTo(x: number, z: number): boolean {
    const end = this.seconds + LEG_TIMEOUT;
    while (this.seconds < end) {
      const { position, grounded } = this.sim.state;
      const dx = x - position.x;
      const dz = z - position.z;
      if (Math.hypot(dx, dz) < ARRIVE_RADIUS && grounded) {
        this.idle(0.3);
        return true;
      }
      this.step(input({ forward: true, yaw: yawToward(dx, dz) }));
    }
    return false;
  }

  /** Runs, jumps and lands on `leg.target`, or fails by landing elsewhere or timing out. */
  fly(leg: Leg): LegResult {
    const start = this.seconds;
    const origin = this.sim.state.position;
    let jumped = false;
    let airJumped = false;
    let dashed = false;
    let liftoff = -1;
    let bestReach = -Infinity;
    let lastDir = { x: 0, z: -1 };

    while (this.seconds - start < LEG_TIMEOUT) {
      const { position, velocity, grounded } = this.sim.state;
      const dx = leg.target.x - position.x;
      const dz = leg.target.z - position.z;
      const distance = Math.hypot(dx, dz);
      const dir = leg.heading ?? (distance > MIN_STEER_DISTANCE ? { x: dx / distance, z: dz / distance } : lastDir);
      lastDir = dir;
      if (liftoff >= 0 && this.feet >= leg.target.height - TOP_TOLERANCE) {
        bestReach = Math.max(bestReach, (position.x - origin.x) * dir.x + (position.z - origin.z) * dir.z);
      }
      if (liftoff >= 0 && grounded && this.seconds - liftoff > MIN_AIR_TIME) {
        this.idle(0.2);
        return { landed: this.standingOn(leg.target), seconds: this.seconds - start, bestReach };
      }

      const arrived = liftoff >= 0 && distance < ARRIVE_RADIUS;
      let press: Partial<SimInput> = { forward: !arrived, yaw: yawToward(dir.x, dir.z) };
      if (!jumped && this.shouldJump(leg, dir)) {
        press = { ...press, jump: true };
        jumped = true;
      } else if (liftoff >= 0) {
        if (!airJumped && leg.airJumpAtVy !== undefined && velocity.y <= leg.airJumpAtVy) {
          press = { ...press, jump: true };
          airJumped = true;
        }
        if (!dashed && leg.dashAfter !== undefined && this.seconds - liftoff >= leg.dashAfter) {
          press = { ...press, dash: true };
          dashed = true;
        }
      }
      this.step(input(press));
      if (jumped && liftoff < 0 && !this.sim.state.grounded) liftoff = this.seconds;
    }
    return { landed: false, seconds: this.seconds - start, bestReach };
  }

  private shouldJump(leg: Leg, dir: { x: number; z: number }): boolean {
    const { x, z } = this.sim.state.position;
    if (leg.from === null) return this.sim.state.grounded && footprintDistance(x, z, leg.target) <= leg.jumpLead;
    const ahead = { x: x + dir.x * leg.jumpLead, z: z + dir.z * leg.jumpLead };
    return !insideFootprint(ahead.x, ahead.z, leg.from);
  }
}
