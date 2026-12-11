import type { Samples } from "../screen-state";
import type { ListCopy, ListData, ListRecord } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const listCopy: ListCopy = {
  title: "Invoices",
  noun: "invoice",
  headers: { name: "Customer", reference: "Invoice", status: "Status", owner: "Owner", date: "Due", amount: "Amount" },
  search: { label: "Search invoices", placeholder: "Customer or invoice number" },
  empty: { title: "No invoices yet", description: "Create your first invoice, or import the ones you already sent." },
  noMatch: { title: "No invoices match", description: "Clear a filter or the search to see more.", clear: "Clear filters" },
};

const customers = ["Northwind Freight", "Harbour & Pike Studio", "Kestrel Labs", "Orchard Dental Group", "Bluefin Logistics", "Maple Row Bakery", "Quarry Hill Architects", "Fieldnote Analytics"];
const owners = ["Imani Okafor", "Tomás Ferreira", "Aiko Tanaka"];
const states: ListRecord["status"][] = [
  { value: "paid", tone: "success", label: "Paid" },
  { value: "open", tone: "info", label: "Open" },
  { value: "overdue", tone: "error", label: "Overdue" },
  { value: "paid", tone: "success", label: "Paid" },
  { value: "draft", tone: "neutral", label: "Draft" },
];

const records: ListRecord[] = Array.from({ length: 42 }, (_, i) => ({
  id: `inv_${4821 - i}`,
  name: customers[i % customers.length]!,
  reference: `INV-${4821 - i}`,
  status: states[i % states.length]!,
  owner: owners[i % owners.length]!,
  date: `2026-12-${String(1 + ((i * 5) % 28)).padStart(2, "0")}`,
  amount: Math.round(((i * 7919) % 9000) + 420) + ((i * 37) % 100) / 100,
}));

const filled: ListData = {
  description: "€184,220 outstanding across 42 invoices",
  currency: "EUR",
  views: [
    { id: "all", label: "All" },
    { id: "open", label: "Open" },
    { id: "overdue", label: "Overdue" },
    { id: "draft", label: "Drafts" },
  ],
  view: "all",
  filters: [
    { id: "status", label: "Status", options: [{ value: "paid", label: "Paid" }, { value: "open", label: "Open" }, { value: "overdue", label: "Overdue" }, { value: "draft", label: "Draft" }] },
    { id: "owner", label: "Owner", options: owners.map((o) => ({ value: o, label: o })) },
  ],
  records,
};

export const listSamples: Samples<ListData> = {
  filled: { status: "ready", data: filled },
  empty: { status: "ready", data: { ...filled, description: undefined, records: [] } },
  loading: { status: "loading" },
  error: { status: "error", message: "Invoices could not be loaded.", lastGood: "Check your connection, then try again." },
};
