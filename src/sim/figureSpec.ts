/**
 * Spec 008a: what the game needs to know about a Character's figure, shared by the combat code and the drawing code.
 * Reading 4: one hand point per figure, so a model with longer arms can move it later.
 */
import { BODY_HEIGHT } from "./config";

export interface FigureSpec {
  /** Full height, feet to top of the head, in metres. */
  readonly height: number;
  /** Where launches leave: this far above the body's centre, in metres. */
  readonly handHeight: number;
}

/** The stickman: launches leave 0.4 m above the body's centre, as in 007d (Tuning). */
export const STICKMAN_FIGURE: FigureSpec = { height: BODY_HEIGHT, handHeight: 0.4 };
