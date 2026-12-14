/**
 * Spec 008a behaviour 1: the one figure interface the drawing code talks to. The stickman is the first figure behind
 * it (render/stickmanFigure); the Rodin model plugs into the same place in 008b.
 */
import type * as THREE from "three";
import type { Vec3 } from "../sim/attacks";
import type { CharacterMove } from "../sim/characterMove";
import type { FigureSpec } from "../sim/figureSpec";

export interface CharacterFigure {
  /** The figure's root in the scene. Its position is the body's centre (reading 2); each figure offsets its own origin inside. */
  readonly root: THREE.Object3D;
  /** Height and hand point, shared with the combat code (reading 4). */
  readonly spec: FigureSpec;
  /** Puts the body's centre, heading (radians about up) and lean (radians forward along the heading). Call once per frame first. */
  place(centre: Vec3, heading: number, lean: number): void;
  /**
   * Shows the move the game reports; `groundSpeed` (m/s) drives the legs, and `grounded` says whether he stands on
   * something (spec 008d reading 12). Call after `place`.
   */
  show(move: CharacterMove, groundSpeed: number, dt: number, grounded: boolean): void;
}
