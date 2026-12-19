"use client";

import { useState } from "react";
import { TextInput } from "@kit/components/basic/TextInput";
import { iconProps, Search } from "@kit/components/lib/icons";
import { FilterBar, type AppliedFilter, type FilterField } from "@kit/components/structure/FilterBar";
import { Case, Section } from "./ui";

const fields: FilterField[] = [
  {
    id: "status",
    label: "Status",
    options: [
      { value: "open", label: "Open" },
      { value: "overdue", label: "Overdue" },
      { value: "paid", label: "Paid" },
    ],
  },
  {
    id: "customer",
    label: "Customer",
    options: [
      { value: "northwind", label: "Northwind Studio" },
      { value: "harbour", label: "Harbour Row" },
    ],
  },
];

const views = [
  { id: "all", label: "All invoices" },
  { id: "mine", label: "My open invoices" },
  { id: "late", label: "Overdue this month" },
];

export default function FilterBarMatrix() {
  const [applied, setApplied] = useState<AppliedFilter[]>([
    { field: "status", value: "overdue" },
    { field: "customer", value: "northwind" },
  ]);
  const [view, setView] = useState("mine");
  const add = (field: string, value: string) => setApplied((a) => [...a, { field, value }]);
  const remove = (field: string, value: string) => setApplied((a) => a.filter((x) => !(x.field === field && x.value === value)));
  return (
    <>
      <Section title="Filters and saved views" note="Saved views at the left, one search, one menu to add a filter, and the chosen filters as chips you can remove. On a phone the chips scroll sideways inside their own row.">
        <div className="flex flex-col gap-8">
          <Case label="With views, search and two filters applied">
            <FilterBar
              fields={fields}
              applied={applied}
              onAdd={add}
              onRemove={remove}
              onClear={() => setApplied([])}
              views={views}
              view={view}
              onViewChange={setView}
              search={<TextInput label="Search invoices" size="md" placeholder="Number or customer" prefix={<Search {...iconProps} />} />}
            />
          </Case>
          <Case label="Views, search and Add filter, nothing applied (the row sits on the foot of the boxes)">
            <FilterBar
              fields={fields}
              applied={[]}
              onAdd={() => {}}
              onRemove={() => {}}
              onClear={() => {}}
              views={views}
              view="all"
              onViewChange={() => {}}
              search={<TextInput label="Search invoices" size="md" placeholder="Customer or invoice number" prefix={<Search {...iconProps} />} />}
            />
          </Case>
          <Case label="Nothing applied">
            <FilterBar fields={fields} applied={[]} onAdd={() => {}} onRemove={() => {}} onClear={() => {}} />
          </Case>
        </div>
      </Section>
    </>
  );
}
