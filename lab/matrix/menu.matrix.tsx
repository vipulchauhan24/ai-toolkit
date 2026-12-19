import { Button } from "@kit/components/basic/Button";
import { Menu, type MenuEntry } from "@kit/components/basic/Menu";
import { Ellipsis, iconProps } from "@kit/components/lib/icons";
import { Over, overKind, Section } from "./ui";

const entries: MenuEntry[] = [
  { label: "Rename", shortcut: ["F2"] },
  { label: "Duplicate" },
  { label: "Download zip", shortcut: ["Ctrl", "D"] },
  { type: "separator" },
  { type: "checkbox", label: "Pinned", defaultChecked: true },
  { type: "radio-group", label: "Sort by", defaultValue: "recent", items: [{ value: "recent", label: "Most recent" }, { value: "name", label: "Name" }] },
  { type: "submenu", label: "Move to", items: [{ label: "Drafts" }, { label: "Published" }] },
  { type: "separator" },
  { label: "Delete draft", tone: "danger" },
  { label: "Locked action", disabled: true },
];

export default function MenuMatrix({ open }: { open?: string }) {
  const over = overKind(open);
  if (over) {
    return (
      <Section title={`Popup open inside a ${over}`} note={`Opened for the check: the popup shows over the ${over} and its scrim.`}>
        <Over kind={over}>
          <div className="min-h-80">
            <Menu trigger={<Button>Actions</Button>} entries={entries} defaultOpen />
          </div>
        </Over>
      </Section>
    );
  }
  if (open === "menu") {
    return (
      <Section title="Open menu" note="Opened for the check, with room below it.">
        <div className="min-h-96">
          <Menu trigger={<Button>Actions</Button>} entries={entries} defaultOpen />
        </div>
      </Section>
    );
  }
  return (
    <Section title="Actions" note="Arrow keys move, Enter chooses, a letter jumps, Escape closes. Danger goes last, after a separator.">
      <div className="flex flex-wrap items-center gap-3">
        <Menu trigger={<Button>Actions</Button>} entries={entries} />
        <Menu
          trigger={
            <Button iconOnly variant="ghost" aria-label="More actions">
              <Ellipsis {...iconProps} />
            </Button>
          }
          entries={entries.slice(0, 4)}
          align="end"
        />
      </div>
    </Section>
  );
}
