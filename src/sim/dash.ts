import { DASH_CHARGES, DASH_DURATION, DASH_REFILL_TIME } from "./config";
import type { Vec2 } from "./movement";

export interface DashState {
  readonly charges: number;
  /** Seconds until each used charge comes back, one entry per used charge; each counts down on its own. */
  readonly refills: readonly number[];
  /** Seconds of dash left; 0 when not dashing. */
  readonly remaining: number;
  /** Unit direction of the current dash. */
  readonly direction: Vec2;
}

export const INITIAL_DASH: DashState = {
  charges: DASH_CHARGES,
  refills: [],
  remaining: 0,
  direction: { x: 0, z: 0 },
};

export function isDashing(dash: DashState): boolean {
  return dash.remaining > 0;
}

/** Spends a charge and starts a dash. With no charge left (or already dashing) nothing changes. */
export function tryStartDash(dash: DashState, direction: Vec2): DashState {
  if (dash.charges <= 0 || isDashing(dash)) return dash;
  return {
    charges: dash.charges - 1,
    refills: [...dash.refills, DASH_REFILL_TIME],
    remaining: DASH_DURATION,
    direction,
  };
}

/** Advances the dash and each used charge's own refill by `dt` seconds. */
export function tickDash(dash: DashState, dt: number): DashState {
  const remaining = Math.max(0, dash.remaining - dt);
  const counted = dash.refills.map((t) => t - dt);
  const refills = counted.filter((t) => t > 0);
  const charges = Math.min(DASH_CHARGES, dash.charges + counted.length - refills.length);
  return { ...dash, remaining, refills, charges };
}
