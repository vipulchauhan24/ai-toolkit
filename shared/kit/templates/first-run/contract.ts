import type { ScreenState } from "../screen-state";

// The first run: the product's home before there is any data. The frame and the title stay; the first action sits
// where the data will appear; setup progress at its true ratio is beside it. `FirstRunCopy` holds the words, shown at
// once; `FirstRunData` holds what loads.

export type FirstRunCopy = {
  /** The page's own title, a noun, never a greeting: "Overview". */
  title: string;
  description: string;
  empty: { title: string; description: string; action: string; secondary: string; secondaryHref: string };
  setup: { title: string; progress: string; all: string; href: string };
  /** What will show here once there is data, said in the frame of each block: "Paid and overdue invoices appear here." */
  later: { title: string; description: string }[];
};

export type FirstRunData = {
  steps: { id: string; title: string; status: "done" | "current" | "upcoming"; href: string }[];
};

export type FirstRunState = ScreenState<FirstRunData>;
