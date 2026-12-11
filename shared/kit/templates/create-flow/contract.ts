import type { ScreenState } from "../screen-state";

// A create flow: a few steps to make one thing (here an invoice), with what is being made summed up beside the form.
// `CreateCopy` holds the words, shown at once; `CreateData` holds what loads: the choices and the draft.

export type CreateStep = "customer" | "items" | "review";

export type CreateCopy = {
  title: string;
  steps: Record<CreateStep, string>;
  customer: { label: string; placeholder: string; due: string; dueOptions: { value: string; label: string }[] };
  items: { description: string; quantity: string; price: string; add: string; remove: string; none: string };
  review: { customer: string; due: string; lines: string };
  summary: { title: string; subtotal: string; tax: string; total: string; noCustomer: string };
  back: string;
  next: string;
  send: string;
  saveDraft: string;
};

export type CreateLine = { id: string; description: string; quantity: number; price: number };

export type CreateData = {
  customers: { value: string; label: string }[];
  currency: string;
  /** The tax rate, as a share: 0.21. */
  taxRate: number;
  draft: { customer: string | null; due: string; lines: CreateLine[] };
  /** The step the flow opens on: where a saved draft was left. */
  step: CreateStep;
};

export type CreateState = ScreenState<CreateData>;
