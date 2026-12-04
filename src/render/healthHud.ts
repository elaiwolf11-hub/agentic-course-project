import { hpText } from "../sim/combatReadout";

/** Spec 004 item 4: the Character's health bar in the top-left corner: its name above a red bar with a "recent damage" strip. */
export interface HealthHudElements {
  readonly name: HTMLElement;
  readonly fill: HTMLElement;
  readonly trail: HTMLElement;
  readonly text: HTMLElement;
}

function percent(value: number, max: number): string {
  return `${Math.max(0, Math.min(100, (value / max) * 100)).toFixed(2)}%`;
}

export class HealthHud {
  private shown = "";

  constructor(
    private readonly el: HealthHudElements,
    name: string,
  ) {
    el.name.textContent = name;
  }

  /** `trail` is the recent-damage strip, in HP; it is never below `hp`. */
  render(hp: number, maxHp: number, trail: number): void {
    const key = `${hp.toFixed(1)}|${trail.toFixed(1)}`;
    if (key === this.shown) return;
    this.shown = key;
    this.el.fill.style.width = percent(hp, maxHp);
    this.el.trail.style.width = percent(trail, maxHp);
    this.el.text.textContent = hpText(hp, maxHp);
  }
}
