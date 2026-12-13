import type { ScreenState } from "../screen-state";

// Search results: what matched, grouped by kind, with a count per kind and the matched words marked. The command
// palette (structure/CommandPalette) finds and jumps; this screen is for reading a longer list.
// `SearchCopy` holds the words, shown at once; `SearchData` holds what loads.

export type SearchCopy = {
  title: string;
  search: { label: string; placeholder: string };
  /** The kinds a person can narrow to, "all" first. */
  kinds: { id: string; label: string }[];
  /** May hold {count} and {query}. */
  summary: string;
  viewAll: string;
  none: { title: string; description: string; clear: string };
};

export type SearchResult = {
  id: string;
  kind: string;
  title: string;
  meta?: string;
  /** A figure at the right, in tabular figures: an amount. */
  value?: string;
  href: string;
  status?: { tone: "success" | "warning" | "error" | "info" | "neutral"; label: string };
};

export type SearchData = { query: string; results: SearchResult[] };

export type SearchState = ScreenState<SearchData>;
