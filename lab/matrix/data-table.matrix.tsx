"use client";

import { Button } from "@kit/components/basic/Button";
import { DataTable, type DataColumn } from "@kit/components/data/DataTable";
import { invoices, money, statusPill, type Invoice } from "./table-data";
import { Case, Section } from "./ui";

const columns: DataColumn<Invoice>[] = [
  { id: "customer", header: "Customer", kind: "identity", value: (r) => r.customer, href: (r) => `#${r.id}` },
  { id: "id", header: "Invoice", kind: "id", value: (r) => r.id },
  { id: "status", header: "Status", kind: "status", value: (r) => r.status, cell: (r) => statusPill(r.status) },
  { id: "due", header: "Due", kind: "date", value: (r) => r.due },
  { id: "contact", header: "Contact", kind: "text", value: (r) => r.contact, hidden: true },
  { id: "sent", header: "Reminders", kind: "number", value: (r) => r.sent },
  { id: "amount", header: "Amount", kind: "number", key: true, value: (r) => r.amount, cell: (r) => money(r.amount) },
];

export default function DataTableMatrix() {
  return (
    <>
      <Section title="Full list" note="The total above, sort by a header (the arrow shows on the active column only), a Columns menu, rows selected for the bulk bar, ten rows a page with the range shown. Numbers align right, their headers flush with them.">
        <DataTable
          label="Invoices"
          noun="invoice"
          rows={invoices}
          columns={columns}
          rowId={(r) => r.id}
          defaultSort={{ id: "due" }}
          pageSize={10}
          selectable
          columnChoice
          bulkActions={() => (
            <>
              <Button size="sm">Send reminder</Button>
              <Button size="sm" variant="danger">
                Void
              </Button>
            </>
          )}
        />
      </Section>
      <Section title="Header in view" note="With a height the table scrolls inside its frame and the header stays put.">
        <DataTable label="Invoices" noun="invoice" rows={invoices} columns={columns} rowId={(r) => r.id} height={320} current="INV-4819" showCount={false} />
      </Section>
      <Section title="States" note="Loading keeps the header and draws rows at their real height. Empty and error keep the frame and say one sentence.">
        <div className="grid grid-cols-1 gap-8">
          <Case label="loading">
            <DataTable label="Invoices" noun="invoice" rows={[]} columns={columns} rowId={(r) => r.id} loading pageSize={5} />
          </Case>
          <Case label="empty">
            <DataTable label="Invoices" noun="invoice" rows={[]} columns={columns} rowId={(r) => r.id} empty={<p className="m-0 text-center text-text-muted">No invoices match these filters. Clear a filter to see more.</p>} />
          </Case>
        </div>
      </Section>
    </>
  );
}
