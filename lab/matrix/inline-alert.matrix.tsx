import { Button } from "@kit/components/basic/Button";
import { InlineAlert } from "@kit/components/feedback/InlineAlert";
import { Case, Section } from "./ui";

export default function InlineAlertMatrix() {
  return (
    <>
      <Section title="Inline alert" note="Beside what it is about. A quiet box; the colour only on its icon. An error says what failed, when the data was last good, and offers a retry.">
        <div className="grid grid-cols-1 gap-4 desktop:grid-cols-2">
          <Case label="error, in a block that failed">
            <InlineAlert tone="error" title="Could not load invoices" action={<Button size="sm">Try again</Button>}>
              The last good data is from 09:14. Check your connection, then try again.
            </InlineAlert>
          </Case>
          <Case label="warning">
            <InlineAlert tone="warning" title="Two invoices have no customer email">They will be skipped from tonight&apos;s reminders.</InlineAlert>
          </Case>
          <Case label="success">
            <InlineAlert tone="success">Bank details confirmed. Payouts resume on the next business day.</InlineAlert>
          </Case>
          <Case label="info">
            <InlineAlert tone="info">Changes to tax rates apply to invoices created from now on.</InlineAlert>
          </Case>
        </div>
      </Section>
    </>
  );
}
