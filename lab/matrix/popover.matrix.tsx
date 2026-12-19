import { Button } from "@kit/components/basic/Button";
import { Checkbox } from "@kit/components/basic/Checkbox";
import { Popover } from "@kit/components/basic/Popover";
import { TextInput } from "@kit/components/basic/TextInput";
import { Over, overKind, Section } from "./ui";

function Body() {
  return (
    <div className="flex flex-col gap-3">
      <TextInput label="Customer" name="customer" size="md" placeholder="Harbour & Pine" />
      <Checkbox label="Overdue only" name="overdue" />
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="ghost">
          Clear
        </Button>
        <Button size="sm" variant="primary">
          Apply
        </Button>
      </div>
    </div>
  );
}

export default function PopoverMatrix({ open }: { open?: string }) {
  const over = overKind(open);
  if (over) {
    return (
      <Section title={`Popup open inside a ${over}`} note={`Opened for the check: the popup shows over the ${over} and its scrim.`}>
        <Over kind={over}>
          <div className="min-h-80">
            <Popover trigger={<Button>Filters</Button>} title="Filter payments" description="Narrow the list." defaultOpen><Checkbox label="Overdue only" /></Popover>
          </div>
        </Over>
      </Section>
    );
  }
  if (open === "panel") {
    return (
      <Section title="Open popover" note="Opened for the check, with room below it.">
        <div className="min-h-96">
          <Popover trigger={<Button>Filters</Button>} title="Filter payments" description="Narrow the list." defaultOpen>
            <Body />
          </Popover>
        </div>
      </Section>
    );
  }
  return (
    <Section title="Anchored panel" note="For a small task that does not need the whole screen. Escape closes it.">
      <div className="flex flex-wrap gap-3">
        <Popover trigger={<Button>Filters</Button>} title="Filter payments" description="Narrow the list.">
          <Body />
        </Popover>
        <Popover trigger={<Button variant="ghost">Aligned to the end</Button>} title="Share" align="end">
          <p className="text-body text-text-muted">Anyone with the link can view this invoice.</p>
        </Popover>
      </div>
    </Section>
  );
}
