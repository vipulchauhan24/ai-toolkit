import type { Activity } from "../../components/data/ActivityFeed";
import type { Description } from "../../components/data/DescriptionList";
import type { FigureChange } from "../../components/data/StatCard";
import type { ScreenState } from "../screen-state";

// One record's page: who or what it is, its figures, its facts, the things that belong to it, and its history.
// `RecordDetailCopy` holds the screen's words, which show at once; `RecordDetailData` holds what loads. Rename the
// fields to the product's own when the screen is built; keep the shape.

export type RecordDetailCopy = {
  /** The pages above the record: [{ label: "Customers", href: "/customers" }]. */
  parents: { label: string; href: string }[];
  /** The figures, in order. Their values come in the data, by id. */
  figures: { id: string; label: string; unit?: string }[];
  facts: { title: string };
  related: {
    title: string;
    noun: string;
    headers: { reference: string; status: string; date: string; amount: string };
    viewAll: string;
    /** Said when there are none: "No invoices for this customer yet". */
    empty: string;
  };
  activity: { title: string; empty: string };
};

export type RelatedItem = {
  id: string;
  reference: string;
  status: { tone: "success" | "warning" | "error" | "info" | "neutral"; label: string };
  /** An ISO date: "2026-12-11". */
  date: string;
  amount: number;
};

export type RecordDetailData = {
  /** The record's name, the page title: "Kestrel Labs". */
  name: string;
  /** Its ID, shown in monospace with a copy button. */
  id: string;
  /** Three or four key facts under the title: Owner, Customer since, Terms. */
  details: { label: string; value: string }[];
  status?: { tone: "success" | "warning" | "error" | "info" | "neutral"; label: string };
  /** One per figure in the copy, by id. A missing value is "–". */
  figures: { id: string; value: string; change?: FigureChange }[];
  facts: Description[];
  related: { total: number; href: string; currency: string; items: RelatedItem[] };
  activity: Activity[];
};

export type RecordDetailState = ScreenState<RecordDetailData>;
