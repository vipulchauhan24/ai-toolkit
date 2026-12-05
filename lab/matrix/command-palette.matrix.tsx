"use client";

import { useState } from "react";
import { Button } from "@kit/components/basic/Button";
import { FileText, House, iconProps, Plus, Settings, Users } from "@kit/components/lib/icons";
import { CommandPalette, type CommandGroup, type CommandItem } from "@kit/components/structure/CommandPalette";
import { Section } from "./ui";

const groups: CommandGroup[] = [
  {
    value: "Actions",
    items: [
      { value: "new-invoice", label: "Create invoice", icon: <Plus {...iconProps} />, shortcut: ["C"] },
      { value: "new-customer", label: "Add customer", icon: <Users {...iconProps} /> },
    ],
  },
  {
    value: "Go to",
    items: [
      { value: "overview", label: "Overview", icon: <House {...iconProps} />, shortcut: ["G", "O"] },
      { value: "invoices", label: "Invoices", icon: <FileText {...iconProps} />, shortcut: ["G", "I"] },
      { value: "settings", label: "Settings", icon: <Settings {...iconProps} /> },
    ],
  },
];

const recent: CommandItem[] = [{ value: "inv-4821", label: "INV-4821, Northwind Studio", icon: <FileText {...iconProps} /> }];

export default function CommandPaletteMatrix({ open }: { open?: string }) {
  const [isOpen, setOpen] = useState(open === "palette");
  const [last, setLast] = useState<string | null>(null);
  return (
    <>
      <Section title="Command palette" note="Search and actions in one window. Opens with Ctrl+K or Cmd+K from anywhere; type, arrow to an item, press Enter; Escape closes it. Recent items show first while nothing is typed.">
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => setOpen(true)}>Open the palette</Button>
          {last ? <span className="text-body text-text-muted">Chose: {last}</span> : null}
        </div>
        <CommandPalette open={isOpen} onOpenChange={setOpen} groups={groups} recent={recent} onSelect={(item) => setLast(item.label)} />
      </Section>
    </>
  );
}
