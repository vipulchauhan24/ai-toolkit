import type { Samples } from "../screen-state";
import type { FirstRunCopy, FirstRunData } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const firstRunCopy: FirstRunCopy = {
  title: "Overview",
  description: "Northwind Freight",
  empty: {
    title: "Send your first invoice",
    description: "Once you send invoices, what you are owed, what is paid and what is late shows here.",
    action: "Create an invoice",
    secondary: "Import invoices from a CSV",
    secondaryHref: "#import",
  },
  setup: { title: "Setup", progress: "{done} of {total} done", all: "See all steps", href: "#onboarding" },
  later: [
    { title: "Collected", description: "Money paid to you this month." },
    { title: "Overdue", description: "Invoices past their due date, oldest first." },
  ],
};

const steps: FirstRunData["steps"] = [
  { id: "business", title: "Add your business details", status: "done", href: "#business" },
  { id: "bank", title: "Connect a bank account", status: "done", href: "#bank" },
  { id: "brand", title: "Add your logo and colours", status: "current", href: "#brand" },
  { id: "invoice", title: "Send your first invoice", status: "upcoming", href: "#new-invoice" },
];

export const firstRunSamples: Samples<FirstRunData> = {
  filled: { status: "ready", data: { steps } },
  empty: { status: "ready", data: { steps: steps.map((s, i) => ({ ...s, status: i === 0 ? "current" : "upcoming" })) } },
  loading: { status: "loading" },
  error: { status: "error", message: "Your workspace could not be loaded.", lastGood: "Check your connection, then try again." },
};
