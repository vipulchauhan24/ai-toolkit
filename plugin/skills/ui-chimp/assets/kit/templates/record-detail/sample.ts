import type { Samples } from "../screen-state";
import type { RecordDetailCopy, RecordDetailData } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const recordCopy: RecordDetailCopy = {
  parents: [{ label: "Customers", href: "#customers" }],
  figures: [
    { id: "outstanding", label: "Outstanding" },
    { id: "paid", label: "Paid this year" },
    { id: "days", label: "Average days to pay", unit: "days" },
  ],
  facts: { title: "Details" },
  related: {
    title: "Invoices",
    noun: "invoice",
    headers: { reference: "Invoice", status: "Status", date: "Due", amount: "Amount" },
    viewAll: "View all",
    empty: "No invoices for this customer yet",
  },
  activity: { title: "Activity", empty: "Payments, reminders and notes on this customer show here." },
};

const filled: RecordDetailData = {
  name: "Kestrel Labs",
  id: "cus_8Hq2Lx0K",
  details: [
    { label: "Owner", value: "Aiko Tanaka" },
    { label: "Customer since", value: "March 2025" },
    { label: "Terms", value: "Net 30" },
  ],
  status: { tone: "error", label: "2 overdue" },
  figures: [
    { id: "outstanding", value: "€14,309.50" },
    { id: "paid", value: "€61,240", change: { value: 18.2, window: "vs last year" } },
    { id: "days", value: "24", change: { value: 9.1, window: "vs last year", better: "down" } },
  ],
  facts: [
    { label: "Billing email", value: "accounts@kestrel-labs.test", copy: "accounts@kestrel-labs.test" },
    { label: "Tax number", value: "NL 8612.44.903.B01", copy: "NL861244903B01", mono: true },
    { label: "Address", value: "Keizersgracht 312, Amsterdam" },
    { label: "Currency", value: "EUR" },
    { label: "Payment method", value: "Bank transfer" },
    { label: "Phone", value: null },
  ],
  related: {
    total: 23,
    href: "#invoices?customer=cus_8Hq2Lx0K",
    currency: "EUR",
    items: [
      { id: "inv_4819", reference: "INV-4819", status: { tone: "error", label: "Overdue" }, date: "2026-12-11", amount: 7259 },
      { id: "inv_4811", reference: "INV-4811", status: { tone: "error", label: "Overdue" }, date: "2026-12-04", amount: 4830.5 },
      { id: "inv_4803", reference: "INV-4803", status: { tone: "info", label: "Open" }, date: "2026-12-28", amount: 2220 },
      { id: "inv_4795", reference: "INV-4795", status: { tone: "success", label: "Paid" }, date: "2026-11-20", amount: 6410 },
      { id: "inv_4787", reference: "INV-4787", status: { tone: "success", label: "Paid" }, date: "2026-11-06", amount: 3980 },
    ],
  },
  activity: [
    { id: "a1", action: "Reminder sent for", object: { label: "INV-4819", href: "#inv_4819" }, time: "9:00 AM", day: "Today" },
    { id: "a2", actor: { name: "Aiko Tanaka" }, action: "added a note", time: "3:12 PM", day: "Yesterday", detail: "Their finance lead is back on Monday and will pay both overdue invoices then." },
    { id: "a3", actor: { name: "Aiko Tanaka" }, action: "sent", object: { label: "INV-4803", href: "#inv_4803" }, time: "10:40 AM", day: "Mon 8 Dec" },
  ],
};

const empty: RecordDetailData = {
  ...filled,
  name: "Maple Row Bakery",
  id: "cus_3Tw9Pa1M",
  details: [
    { label: "Owner", value: "Imani Okafor" },
    { label: "Customer since", value: "Today" },
    { label: "Terms", value: "Net 14" },
  ],
  status: undefined,
  figures: filled.figures.map((f) => ({ id: f.id, value: f.id === "days" ? "–" : "€0" })),
  related: { ...filled.related, total: 0, items: [] },
  activity: [],
};

export const recordSamples: Samples<RecordDetailData> = {
  filled: { status: "ready", data: filled },
  empty: { status: "ready", data: empty },
  loading: { status: "loading" },
  error: { status: "error", message: "This customer could not be loaded.", lastGood: "Check your connection, then try again." },
};
