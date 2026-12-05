"use client";

import { useState } from "react";
import { Button } from "@kit/components/basic/Button";
import { Checkbox } from "@kit/components/basic/Checkbox";
import { BulkActionBar } from "@kit/components/structure/BulkActionBar";
import { Section } from "./ui";

const rows = ["INV-4821", "INV-4820", "INV-4819", "INV-4818", "INV-4817", "INV-4816", "INV-4815", "INV-4814"];

export default function BulkActionBarMatrix() {
  const [selected, setSelected] = useState<string[]>(["INV-4821", "INV-4819", "INV-4817"]);
  const toggle = (id: string, on: boolean) => setSelected((s) => (on ? [...s, id] : s.filter((x) => x !== id)));
  return (
    <>
      <Section title="Bulk action bar" note="Appears under the list while rows are selected: how many, what can be done to them, and a way to let go. It sticks to the bottom of the list's scroll area and never floats over the page. Clear the selection to see it go.">
        <div className="relative h-80 overflow-y-auto rounded-panel border border-border bg-surface p-4">
          <ul className="flex flex-col gap-1 pb-48">
            {rows.map((id) => (
              <li key={id} className="flex h-(--row-h) items-center">
                <Checkbox label={id} checked={selected.includes(id)} onCheckedChange={(on) => toggle(id, on)} />
              </li>
            ))}
          </ul>
          <BulkActionBar count={selected.length} noun="invoice" onClear={() => setSelected([])}>
            <Button>Send reminder</Button>
            <Button>Download</Button>
            <Button variant="danger">Delete</Button>
          </BulkActionBar>
        </div>
      </Section>
    </>
  );
}
