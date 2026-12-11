import type { Samples } from "../screen-state";
import type { SearchCopy, SearchData } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const searchCopy: SearchCopy = {
  title: "Search",
  search: { label: "Search everything", placeholder: "Invoices, customers, payments" },
  kinds: [
    { id: "all", label: "All" },
    { id: "invoice", label: "Invoices" },
    { id: "customer", label: "Customers" },
    { id: "payment", label: "Payments" },
  ],
  summary: "{count} results for “{query}”",
  viewAll: "View all",
  none: { title: "Nothing matches “{query}”", description: "Check the spelling, or search by an invoice number or a customer's email.", clear: "Clear search" },
};

const filled: SearchData = {
  query: "kestrel",
  results: [
    { id: "c1", kind: "customer", title: "Kestrel Labs", meta: "accounts@kestrel-labs.test · 23 invoices", href: "#cus_8Hq2Lx0K" },
    { id: "i1", kind: "invoice", title: "INV-4819 · Kestrel Labs", meta: "Due 11 Dec", value: "€7,259.00", href: "#inv_4819", status: { tone: "error", label: "Overdue" } },
    { id: "i2", kind: "invoice", title: "INV-4811 · Kestrel Labs", meta: "Due 4 Dec", value: "€4,830.50", href: "#inv_4811", status: { tone: "error", label: "Overdue" } },
    { id: "i3", kind: "invoice", title: "INV-4803 · Kestrel Labs", meta: "Due 28 Dec", value: "€2,220.00", href: "#inv_4803", status: { tone: "info", label: "Open" } },
    { id: "i4", kind: "invoice", title: "INV-4795 · Kestrel Labs", meta: "Paid 18 Nov", value: "€6,410.00", href: "#inv_4795", status: { tone: "success", label: "Paid" } },
    { id: "p1", kind: "payment", title: "Payment from Kestrel Labs", meta: "Bank transfer · 18 Nov", value: "€6,410.00", href: "#pay_1" },
    { id: "p2", kind: "payment", title: "Payment from Kestrel Labs", meta: "Card · 4 Nov", value: "€3,980.00", href: "#pay_2" },
  ],
};

export const searchSamples: Samples<SearchData> = {
  filled: { status: "ready", data: filled },
  empty: { status: "ready", data: { query: "kestral", results: [] } },
  loading: { status: "loading" },
  error: { status: "error", message: "Search is not answering right now.", lastGood: "Try again in a moment." },
};
