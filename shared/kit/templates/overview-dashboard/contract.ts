import type { Activity } from "../../components/data/ActivityFeed";
import type { FigureChange } from "../../components/data/StatCard";
import type { LinePoint } from "../../components/charts/LineChart";
import type { ScreenState } from "../screen-state";

// An overview: the figures that answer the screen's question, one trend, what needs doing, and what happened.
// `OverviewCopy` holds the screen's words, which show at once; `OverviewData` holds what loads. Rename the fields to
// the product's own when the screen is built; keep the shape.

export type OverviewCopy = {
  /** The page title, a noun: "Overview". */
  title: string;
  /** The figures, in order, the answer figure first. Their values come in the data, by id. */
  figures: { id: string; label: string; unit?: string; lead?: boolean }[];
  trend: { title: string; unit: string; empty: string };
  attention: { title: string; noun: string; empty: string; referenceTitle?: string };
  activity: { title: string; empty: string };
};

export type OverviewItem = {
  id: string;
  title: string;
  meta?: string;
  status?: { tone: "success" | "warning" | "error" | "info" | "neutral"; label: string };
  /** Formatted: "€4,016.00". */
  value?: string;
  href?: string;
};

export type OverviewData = {
  /** One grey line about the data: "Northwind Freight, the last 30 days". */
  description?: string;
  /** When the data is from: "Updated 4:09 PM". */
  updated: string;
  periods: { value: string; label: string }[];
  period: string;
  /** One per figure in the copy, by id. A missing value is "–". */
  figures: { id: string; value: string; change?: FigureChange }[];
  trend: { points: LinePoint[]; compare?: { name: string; values: (number | null)[] }; events?: { at: number; label: string }[] };
  attention: {
    total: number;
    href: string;
    items: OverviewItem[];
    /** What fills the card when nothing needs doing: facts a person checks there, such as the reminder schedule. */
    reference?: { label: string; value: string }[];
  };
  activity: Activity[];
};

export type OverviewState = ScreenState<OverviewData>;
