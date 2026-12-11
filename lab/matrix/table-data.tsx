import { StatusPill } from "@kit/components/basic/Badge";

// The invoices the table and list pages draw. Fixed values, so a finding is repeatable.

export type Invoice = { id: string; customer: string; contact: string; status: "paid" | "open" | "overdue" | "draft"; amount: number; due: string; sent: number | null };

const customers = [
  ["Northwind Freight", "Imani Okafor"],
  ["Harbour & Pike Studio", "Tomás Ferreira"],
  ["Kestrel Labs", "Aiko Tanaka"],
  ["Orchard Dental Group", "Priya Raman"],
  ["Bluefin Logistics", "Lars Nyberg"],
  ["Maple Row Bakery", "Chloé Martin"],
  ["Quarry Hill Architects", "Daniel Mensah"],
  ["Fieldnote Analytics", "Sofia Lindqvist"],
] as const;
const statuses: Invoice["status"][] = ["paid", "open", "overdue", "paid", "draft", "paid", "open", "paid", "overdue", "paid", "open", "paid"];

export const invoices: Invoice[] = Array.from({ length: 27 }, (_, i) => {
  const [customer, contact] = customers[i % customers.length]!;
  const status = statuses[i % statuses.length]!;
  return {
    id: `INV-${4821 - i}`,
    customer,
    contact,
    status,
    amount: Math.round(((i * 7919) % 9000) + 420 + ((i * 37) % 100) / 100),
    due: `2026-12-${String(1 + ((i * 5) % 28)).padStart(2, "0")}`,
    sent: status === "draft" ? null : 1 + (i % 3),
  };
});

export const money = (n: number) => `€${new Intl.NumberFormat("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;

const tone = { paid: "success", open: "info", overdue: "error", draft: "neutral" } as const;
const word = { paid: "Paid", open: "Open", overdue: "Overdue", draft: "Draft" } as const;
export const statusPill = (s: Invoice["status"]) => <StatusPill status={tone[s]}>{word[s]}</StatusPill>;
