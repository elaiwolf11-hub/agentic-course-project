/**
 * Spec 007a readings 4 and 5: the F3 lines for Spirit Warrior's moves. They go at the very end of the panel:
 * `combo: N` for both Characters, then `Brute knocked` and `Ninja knocked`, each only while that Enemy is there.
 */

/** The part of an Enemy's view these lines read. */
export interface KnockedView {
  readonly knocked?: boolean;
}

function yesNo(on: boolean | undefined): string {
  return on === true ? "yes" : "no";
}

export function spiritDebugLines(comboCount: number, brute: KnockedView | null, ninja: KnockedView | null): string[] {
  const lines = [`combo: ${comboCount}`];
  if (brute) lines.push(`Brute knocked: ${yesNo(brute.knocked)}`);
  if (ninja) lines.push(`Ninja knocked: ${yesNo(ninja.knocked)}`);
  return lines;
}
