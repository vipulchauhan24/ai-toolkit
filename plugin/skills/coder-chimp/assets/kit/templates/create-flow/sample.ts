import type { Samples } from "../screen-state";
import type { CreateCopy, CreateData } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const createCopy: CreateCopy = {
  title: "New invoice",
  steps: { customer: "Customer", items: "Items", review: "Review and send" },
  customer: {
    label: "Customer",
    placeholder: "Choose a customer",
    due: "Payment due",
    dueOptions: [
      { value: "14", label: "In 14 days" },
      { value: "30", label: "In 30 days" },
      { value: "60", label: "In 60 days" },
    ],
  },
  items: { description: "Description", quantity: "Quantity", price: "Unit price", add: "Add a line", remove: "Remove line", none: "Add the first line: what you are charging for." },
  review: { customer: "Customer", due: "Payment due", lines: "Lines" },
  summary: { title: "Invoice", subtotal: "Subtotal", tax: "VAT 21%", total: "Total due", noCustomer: "No customer chosen yet" },
  back: "Back",
  next: "Continue",
  send: "Send invoice",
  saveDraft: "Save draft",
};

const customers = [
  { value: "cus_1", label: "Northwind Freight" },
  { value: "cus_2", label: "Kestrel Labs" },
  { value: "cus_3", label: "Orchard Dental Group" },
  { value: "cus_4", label: "Bluefin Logistics" },
];

const filled: CreateData = {
  customers,
  currency: "EUR",
  taxRate: 0.21,
  step: "items",
  draft: {
    customer: "cus_2",
    due: "30",
    lines: [
      { id: "l1", description: "Freight audit, November", quantity: 1, price: 2400 },
      { id: "l2", description: "Customs filings", quantity: 6, price: 85 },
    ],
  },
};

export const createSamples: Samples<CreateData> = {
  filled: { status: "ready", data: filled },
  empty: { status: "ready", data: { ...filled, step: "customer", draft: { customer: null, due: "30", lines: [] } } },
  loading: { status: "loading" },
  error: { status: "error", message: "Your customers could not be loaded, so the invoice cannot start.", lastGood: "Check your connection, then try again." },
};
