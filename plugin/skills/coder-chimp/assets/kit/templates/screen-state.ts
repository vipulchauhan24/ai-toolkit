// What every screen template takes: its data, or the reason there is none yet. A template draws each status; an
// empty screen is "ready" with empty data, so the template decides what empty looks like from the data itself.

export type ScreenState<T> =
  | { status: "loading" }
  | { status: "error"; message: string; lastGood?: string }
  | { status: "ready"; data: T };

/** The four states every template is checked in, in the order they are checked. */
export const SAMPLE_STATES = ["filled", "empty", "loading", "error"] as const;
export type SampleState = (typeof SAMPLE_STATES)[number];

/** One sample per state: what the data contract stage starts from, and what the screen check opens with ?state=. */
export type Samples<T> = Record<SampleState, ScreenState<T>>;

/** Copy with named gaps filled: fill("Delete {workspace}?", { workspace: "Northwind" }) gives "Delete Northwind?". */
export function fill(text: string, values: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (gap, key: string) => values[key] ?? gap);
}
