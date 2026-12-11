import type { Samples } from "../screen-state";
import type { BillingCopy, BillingData, BillingPlan } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const billingCopy: BillingCopy = {
  title: "Billing",
  usage: { title: "Usage this month", description: "Counts start again on the first of each month." },
  plans: { title: "Plan", description: "Change at any time; the difference is charged or credited on the next invoice.", current: "Current plan", upgrade: "Upgrade to {plan}", switch: "Switch to {plan}", contact: "Contact sales" },
  payment: { title: "Payment method", description: "Charged on the first of each month.", update: "Update", add: "Add a payment method", none: "No payment method yet", card: "Card", expires: "Expires", email: "Receipts go to" },
  invoices: { title: "Invoices", description: "Your invoices from us, as PDFs.", headers: { number: "Invoice", date: "Date", amount: "Amount", status: "Status" }, download: "Download", none: "No invoices yet" },
};

const plans: BillingPlan[] = [
  { id: "starter", name: "Starter", price: "€0", period: "for one person", features: ["5 invoices a month", "Card payments", "Email reminders"] },
  { id: "team", name: "Team", price: "€49", period: "per seat a month", features: ["Unlimited invoices", "Up to 10 seats", "Bank transfers and direct debit", "Accounting sync"], current: true },
  { id: "business", name: "Business", price: "€99", period: "per seat a month", features: ["Everything in Team", "Unlimited seats", "Approval rules", "Audit log and SSO"], recommended: true },
];

const filled: BillingData = {
  usage: [
    { id: "invoices", label: "Invoices sent", used: 412, limit: null, resets: "Resets on 1 January" },
    { id: "seats", label: "Seats", used: 5, limit: 10 },
    { id: "storage", label: "Storage", used: 17.4, limit: 20, unit: "GB" },
  ],
  plans,
  renews: "Renews on 1 January",
  payment: { brand: "Visa", last4: "4242", expires: "08/2028", email: "accounts@northwind-freight.test" },
  invoices: [
    { id: "b1", number: "NW-2026-12", date: "2026-12-01", amount: 245, status: { tone: "success", label: "Paid" }, href: "#b1" },
    { id: "b2", number: "NW-2026-11", date: "2026-11-01", amount: 245, status: { tone: "success", label: "Paid" }, href: "#b2" },
    { id: "b3", number: "NW-2026-10", date: "2026-10-01", amount: 196, status: { tone: "success", label: "Paid" }, href: "#b3" },
  ],
  currency: "EUR",
};

export const billingSamples: Samples<BillingData> = {
  filled: { status: "ready", data: filled },
  // a workspace on the free plan: nothing billed yet
  empty: {
    status: "ready",
    data: {
      ...filled,
      usage: [
        { id: "invoices", label: "Invoices sent", used: 0, limit: 5, resets: "Resets on 1 January" },
        { id: "seats", label: "Seats", used: 1, limit: 1 },
        { id: "storage", label: "Storage", used: 0, limit: 1, unit: "GB" },
      ],
      plans: plans.map((p) => ({ ...p, current: p.id === "starter", recommended: p.id === "team" })),
      renews: undefined,
      payment: null,
      invoices: [],
    },
  },
  loading: { status: "loading" },
  error: { status: "error", message: "Billing could not be loaded.", lastGood: "Check your connection, then try again." },
};
