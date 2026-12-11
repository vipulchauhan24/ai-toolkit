import type { ScreenState } from "../screen-state";

// Billing settings: usage against the plan's limits (the question of this view), the plans, the payment method and the
// past invoices. `BillingCopy` holds the words, shown at once; `BillingData` holds what loads.

export type BillingCopy = {
  title: string;
  usage: { title: string; description: string };
  /** upgrade and switch may hold {plan}: "Upgrade to {plan}". */
  plans: { title: string; description: string; current: string; upgrade: string; switch: string; contact: string };
  payment: { title: string; description: string; update: string; add: string; none: string; card: string; expires: string; email: string };
  invoices: { title: string; description: string; headers: { number: string; date: string; amount: string; status: string }; download: string; none: string };
};

export type BillingPlan = {
  id: string;
  name: string;
  price: string;
  period?: string;
  description?: string;
  features: string[];
  current?: boolean;
  recommended?: boolean;
  /** A plan sold by talking: its action is "Contact sales". */
  sales?: boolean;
};

export type BillingData = {
  usage: { id: string; label: string; used: number; limit: number | null; unit?: string; resets?: string }[];
  plans: BillingPlan[];
  /** When the current plan renews or ends: "Renews on 1 January". */
  renews?: string;
  payment: { brand: string; last4: string; expires: string; email: string } | null;
  invoices: { id: string; number: string; date: string; amount: number; status: { tone: "success" | "error" | "info"; label: string }; href: string }[];
  currency: string;
};

export type BillingState = ScreenState<BillingData>;
