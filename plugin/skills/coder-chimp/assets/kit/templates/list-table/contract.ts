import type { ScreenState } from "../screen-state";

// A full list screen: the records, how they can be narrowed, and what to say when there are none. `ListCopy` holds the
// screen's words, which show at once; `ListData` holds what loads. Rename the record's fields to the product's own
// when the screen is built; keep one identity, one status and one key number.

export type ListCopy = {
  /** The page title, a noun: "Invoices". */
  title: string;
  /** What one record is, in the singular: "invoice". */
  noun: string;
  headers: { name: string; reference: string; status: string; owner: string; date: string; amount: string };
  search: { label: string; placeholder: string };
  /** The first-run empty state: no records at all yet. */
  empty: { title: string; description: string };
  /** When filters or the search leave nothing. */
  noMatch: { title: string; description: string; clear: string };
};

export type ListRecord = {
  id: string;
  /** The identity column: the customer, the person, the project. */
  name: string;
  /** A short reference in monospace: an invoice number, an ID. */
  reference: string;
  status: { value: string; tone: "success" | "warning" | "error" | "info" | "neutral"; label: string };
  owner: string;
  /** An ISO date, compared across rows: "2026-12-11". */
  date: string;
  /** The key number, in the currency's units. */
  amount: number;
};

export type ListData = {
  /** One grey line about the data: "€184,220 outstanding across 42 invoices". */
  description?: string;
  /** An ISO 4217 code: "EUR". */
  currency: string;
  views: { id: string; label: string }[];
  view: string;
  /** What the list can be narrowed by, with the values people pick. */
  filters: { id: "status" | "owner"; label: string; options: { value: string; label: string }[] }[];
  records: ListRecord[];
};

export type ListState = ScreenState<ListData>;
