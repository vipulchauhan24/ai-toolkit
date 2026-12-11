import type { Samples } from "../screen-state";
import type { OverviewCopy, OverviewData } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const overviewCopy: OverviewCopy = {
  title: "Overview",
  figures: [
    { id: "collected", label: "Collected", lead: true },
    { id: "outstanding", label: "Outstanding" },
    { id: "overdue", label: "Overdue" },
    { id: "days", label: "Average days to pay", unit: "days" },
  ],
  trend: { title: "Invoices paid per day", unit: "invoices", empty: "No invoices were paid in this period." },
  attention: { title: "Overdue", noun: "invoice", empty: "Nothing is overdue. Invoices that pass their due date show here, oldest first.", referenceTitle: "Reminder schedule" },
  activity: { title: "Recent activity", empty: "Payments, reminders and changes will show here." },
};

const days = Array.from({ length: 30 }, (_, i) => `${i + 1} Nov`);
const paid = [412, 398, 455, 470, 388, 210, 196, 431, 462, 489, 501, 476, 230, 214, 498, 520, 547, 538, 561, 251, 238, 559, 584, 1310, 602, 590, 268, 249, 611, 634];
const before = [380, 371, 402, 418, 366, 190, 188, 405, 410, 433, 452, 440, 205, 199, 446, 470, 482, 479, 493, 228, 220, 497, 512, 520, 531, 528, 241, 232, 540, 552];
const reference = [
  { label: "First reminder", value: "3 days before due" },
  { label: "Second reminder", value: "On the due date" },
  { label: "Final reminder", value: "7 days after due" },
];

const filled: OverviewData = {
  description: "Northwind Freight, the last 30 days",
  updated: "Updated 4:09 PM",
  periods: [
    { value: "7d", label: "7 days" },
    { value: "30d", label: "30 days" },
    { value: "90d", label: "90 days" },
  ],
  period: "30d",
  figures: [
    { id: "collected", value: "€48,210", change: { value: 12.4, window: "vs prior 30 days" } },
    { id: "outstanding", value: "€12,880", change: { value: -4.2, window: "vs prior 30 days", better: "down" } },
    { id: "overdue", value: "€6,940", change: { value: 8.1, window: "vs prior 30 days", better: "down" } },
    { id: "days", value: "18.2", change: { value: -7.1, window: "vs prior 30 days", better: "down" } },
  ],
  trend: { points: days.map((x, i) => ({ x, y: paid[i] ?? null })), compare: { name: "30 days before", values: before }, events: [{ at: 23, label: "Bulk import" }] },
  attention: {
    total: 14,
    href: "#invoices?status=overdue",
    reference,
    items: [
      { id: "INV-4819", title: "Kestrel Labs", meta: "INV-4819 · due 11 Dec", status: { tone: "error", label: "12 days late" }, value: "€7,259.00", href: "#inv-4819" },
      { id: "INV-4801", title: "Bluefin Logistics", meta: "INV-4801 · due 3 Dec", status: { tone: "error", label: "20 days late" }, value: "€5,800.00", href: "#inv-4801" },
      { id: "INV-4790", title: "Quarry Hill Architects", meta: "INV-4790 · due 1 Dec", status: { tone: "error", label: "22 days late" }, value: "€2,145.50", href: "#inv-4790" },
      { id: "INV-4788", title: "Orchard Dental Group", meta: "INV-4788 · due 28 Nov", status: { tone: "error", label: "25 days late" }, value: "€1,980.00", href: "#inv-4788" },
    ],
  },
  activity: [
    { id: "a1", actor: { name: "Imani Okafor" }, action: "recorded a payment on", object: { label: "INV-4821", href: "#inv-4821" }, time: "4:09 PM", day: "Today" },
    { id: "a2", actor: { name: "Tomás Ferreira" }, action: "sent", object: { label: "INV-4822", href: "#inv-4822" }, time: "11:32 AM", day: "Today" },
    { id: "a3", actor: { name: "Aiko Tanaka" }, action: "changed the due date of", object: { label: "INV-4818", href: "#inv-4818" }, time: "5:47 PM", day: "Yesterday" },
  ],
};

const empty: OverviewData = {
  ...filled,
  description: "Northwind Freight, no invoices yet",
  // a missing value is a dash; a real zero is printed
  figures: filled.figures.map((f) => ({ id: f.id, value: f.id === "days" ? "–" : "€0", change: { value: null, window: "no earlier data" } })),
  trend: { points: days.map((x) => ({ x, y: 0 })) },
  attention: { ...filled.attention, total: 0, items: [] },
  activity: [],
};

export const overviewSamples: Samples<OverviewData> = {
  filled: { status: "ready", data: filled },
  empty: { status: "ready", data: empty },
  loading: { status: "loading" },
  error: { status: "error", message: "The figures could not be loaded.", lastGood: "The last good data is from 09:14." },
};
