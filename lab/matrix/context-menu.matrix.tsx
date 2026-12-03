import { ContextMenu } from "@kit/components/basic/ContextMenu";
import type { MenuEntry } from "@kit/components/basic/Menu";
import { Section } from "./ui";

const entries: MenuEntry[] = [{ label: "Open" }, { label: "Rename", shortcut: ["F2"] }, { type: "separator" }, { label: "Delete", tone: "danger" }];

export default function ContextMenuMatrix() {
  return (
    <Section title="Right click" note="A shortcut, never the only way: every action is on a visible control too. Right click, long press, or the menu key opens it.">
      <ContextMenu entries={entries} className="max-w-form rounded-panel border border-border bg-surface p-4">
        <p className="text-body">INV-4821 Harbour &amp; Pine. Right click anywhere on this card.</p>
      </ContextMenu>
    </Section>
  );
}
