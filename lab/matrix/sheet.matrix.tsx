import { Button } from "@kit/components/basic/Button";
import { Sheet } from "@kit/components/basic/Sheet";
import { Section } from "./ui";

const body = (
  <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-body">
    <dt className="text-text-muted">Customer</dt>
    <dd>Harbour &amp; Pine</dd>
    <dt className="text-text-muted">Amount</dt>
    <dd className="tabular-nums">$6,400.00</dd>
    <dt className="text-text-muted">Due</dt>
    <dd>28 December 2026</dd>
  </dl>
);

export default function SheetMatrix({ open }: { open?: string }) {
  if (open === "sheet") {
    return (
      <Section title="Open sheet" note="Opened for the check: the right edge on a desktop, the bottom on a phone.">
        <Sheet trigger={<Button>Open invoice</Button>} title="Invoice INV-4821" description="Sent on 12 December." defaultOpen footer={<Button variant="primary">Mark as paid</Button>}>
          {body}
        </Sheet>
      </Section>
    );
  }
  return (
    <Section title="Beside the work" note="Slides in from the right on a desktop and up from the bottom on a phone.">
      <Sheet trigger={<Button>Open invoice</Button>} title="Invoice INV-4821" description="Sent on 12 December." footer={<Button variant="primary">Mark as paid</Button>}>
        {body}
      </Sheet>
    </Section>
  );
}
