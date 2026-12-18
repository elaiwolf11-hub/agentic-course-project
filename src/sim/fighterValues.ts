/**
 * Spec 013 behaviour 3 (U1 A): each fighter value is written in one place, in the table of the code that owns it, with
 * its start value and what Run over does to it. The fighter's record (FighterState), its start record and its record
 * after Run over are all built from these tables, so a new value is one edit and cannot be forgotten at Run over.
 */

/** One value of a fighter's record: how it starts, and what Run over does to it. */
export interface FighterValue<T> {
  start(): T;
  afterRunOver(now: T): T;
}

/** A table of fighter values, by name. */
export type FighterValues = { readonly [name: string]: FighterValue<unknown> };

/** The record a table of values describes. */
export type ValuesOf<S extends FighterValues> = { readonly [K in keyof S]: S[K] extends FighterValue<infer T> ? T : never };

/** A value that Run over starts afresh. */
export function startsAfresh<T>(start: () => T): FighterValue<T> {
  // Called with no arguments, so a start function with an optional parameter (initialHealth) never gets the old value.
  return { start, afterRunOver: () => start() };
}

/** A value that Run over keeps as it is. */
export function keptOverRunOver<T>(start: () => T): FighterValue<T> {
  return { start, afterRunOver: (now) => now };
}

function build<S extends FighterValues>(values: S, value: (name: keyof S & string) => unknown): ValuesOf<S> {
  return Object.fromEntries(Object.keys(values).map((name) => [name, value(name)])) as ValuesOf<S>;
}

/**
 * The values of one table, read from a record that holds them (for example a fighter's whole record). A move starts
 * its part from this and changes only what it changes, so a value added to its table needs no edit in the move.
 */
export function partOf<S extends FighterValues>(values: S, record: ValuesOf<S>): ValuesOf<S> {
  return build(values, (name) => record[name]);
}

/** Every value of the table at its start. */
export function startValues<S extends FighterValues>(values: S): ValuesOf<S> {
  return build(values, (name) => values[name].start());
}

/** Every value of the table after Run over; the record given stays as it was. */
export function valuesAfterRunOver<S extends FighterValues>(values: S, now: ValuesOf<S>): ValuesOf<S> {
  return build(values, (name) => values[name].afterRunOver(now[name]));
}
