/**
 * Spec 007a-2 reading 3: the F3 lines `Brute stunned` and `Ninja stunned`. They go at the very end of the panel,
 * after every existing line (after spec 007a's lines), each only while that Enemy is there.
 */

/** The part of an Enemy's view these lines read. */
export interface StunnedView {
  readonly stunned?: boolean;
}

function yesNo(on: boolean | undefined): string {
  return on === true ? "yes" : "no";
}

export function stunDebugLines(brute: StunnedView | null, ninja: StunnedView | null): string[] {
  const lines: string[] = [];
  if (brute) lines.push(`Brute stunned: ${yesNo(brute.stunned)}`);
  if (ninja) lines.push(`Ninja stunned: ${yesNo(ninja.stunned)}`);
  return lines;
}
