import { DASH_CHARGES, DASH_DURATION, DASH_REFILL_TIME } from "./config";
import type { Vec2 } from "./movement";

export interface DashState {
  readonly charges: number;
  /** Seconds until the next charge comes back; only counts down while charges < max. */
  readonly refillTimer: number;
  /** Seconds of dash left; 0 when not dashing. */
  readonly remaining: number;
  /** Unit direction of the current dash. */
  readonly direction: Vec2;
}

export const INITIAL_DASH: DashState = {
  charges: DASH_CHARGES,
  refillTimer: DASH_REFILL_TIME,
  remaining: 0,
  direction: { x: 0, z: 0 },
};

export function isDashing(dash: DashState): boolean {
  return dash.remaining > 0;
}

/** Spends a charge and starts a dash. With no charge left (or already dashing) nothing changes. */
export function tryStartDash(dash: DashState, direction: Vec2): DashState {
  if (dash.charges <= 0 || isDashing(dash)) return dash;
  const refillTimer = dash.charges === DASH_CHARGES ? DASH_REFILL_TIME : dash.refillTimer;
  return { charges: dash.charges - 1, refillTimer, remaining: DASH_DURATION, direction };
}

/** Advances the dash and the charge refill by `dt` seconds. */
export function tickDash(dash: DashState, dt: number): DashState {
  const remaining = Math.max(0, dash.remaining - dt);
  if (dash.charges >= DASH_CHARGES) return { ...dash, remaining };
  const timer = dash.refillTimer - dt;
  if (timer > 0) return { ...dash, remaining, refillTimer: timer };
  const charges = dash.charges + 1;
  return { ...dash, remaining, charges, refillTimer: DASH_REFILL_TIME };
}
