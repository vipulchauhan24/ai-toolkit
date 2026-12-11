// The data contract of one screen. Split it in two files named for the screen, as the screen map names it:
//   lib/contracts/<screen>.ts         the types, which the screen, the logic and the wire-up all import
//   lib/contracts/<screen>.sample.ts  the data of each state, which the screen is built on
//
// Rules: every figure the screen shows has a field; totals are computed from the rows, never typed; the sample data is
// real-looking, uses the spec's own values, and one fact has one value on every screen.

// ---- lib/contracts/<screen>.ts
export type Invoice = {
  id: string;
  customer: string;
  amountCents: number;
  dueOn: string; // ISO date
  status: "open" | "overdue" | "paid";
};

export type InvoicesData =
  | { state: "loading" }
  | { state: "error"; retryable: boolean }
  | { state: "empty" }
  | { state: "filled"; invoices: Invoice[]; openTotalCents: number };

// ---- lib/contracts/<screen>.sample.ts
const invoices: Invoice[] = [
  { id: "INV-4806", customer: "Quill Print Works", amountCents: 125000, dueOn: "2026-03-06", status: "open" },
  { id: "INV-4807", customer: "Fenwick Cycles", amountCents: 89900, dueOn: "2026-02-20", status: "overdue" },
];

export const sample: Record<InvoicesData["state"], InvoicesData> = {
  empty: { state: "empty" },
  loading: { state: "loading" },
  error: { state: "error", retryable: true },
  filled: {
    state: "filled",
    invoices,
    openTotalCents: invoices.filter((i) => i.status !== "paid").reduce((sum, i) => sum + i.amountCents, 0),
  },
};
