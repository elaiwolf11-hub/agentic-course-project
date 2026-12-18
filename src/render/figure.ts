/**
 * Spec 008a behaviour 1: the one figure interface the drawing code talks to. The stickman is the first figure behind
 * it (render/stickmanFigure); the Rodin model plugs into the same place in 008b.
 */
import type * as THREE from "three";
import type { Vec3 } from "../sim/attacks";
import type { CharacterMove } from "../sim/characterMove";
import type { FigureSpec } from "../sim/figureSpec";

/** Spec 014: how he flies now, for the looks of Flight. */
export interface FlyingBody {
  /** In m/s. */
  readonly velocity: Vec3;
  /** Fast Flight (Shift). */
  readonly fast: boolean;
}

/** What the game says about his body, besides his move (spec 008d reading 12). */
export interface BodyState {
  /** Whether he stands on something. */
  readonly grounded: boolean;
  /** His speed upwards, in m/s. */
  readonly climb: number;
  /** How many jumps he made so far, and how many of them in the air. */
  readonly jumps: number;
  readonly airJumps: number;
  /** How many hits he took so far. */
  readonly hits: number;
  /** Null when he is not in Flight (spec 014). */
  readonly flight: FlyingBody | null;
}

export const ON_GROUND: BodyState = { grounded: true, climb: 0, jumps: 0, airJumps: 0, hits: 0, flight: null };

export interface CharacterFigure {
  /** The figure's root in the scene. Its position is the body's centre (reading 2); each figure offsets its own origin inside. */
  readonly root: THREE.Object3D;
  /** Spec 014: it leans and rolls by itself in Flight, so the game leans it only for the feet beam. */
  readonly leansInFlight: boolean;
  /** Height and hand point, shared with the combat code (reading 4). */
  readonly spec: FigureSpec;
  /** Puts the body's centre, heading (radians about up) and lean (radians forward along the heading). Call once per frame first. */
  place(centre: Vec3, heading: number, lean: number): void;
  /**
   * Shows the move the game reports; `groundSpeed` (m/s) drives the legs, `body` the poses in the air and the stance.
   * Call after `place`.
   */
  show(move: CharacterMove, groundSpeed: number, dt: number, body: BodyState): void;
  /** Where the feet beam is drawn from: the feet the player sees. Null: from where it hits. Call after `show`. */
  feetBeamStart(): Vec3 | null;
}
