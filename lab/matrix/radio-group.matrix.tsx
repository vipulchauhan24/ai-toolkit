import { Radio, RadioGroup } from "@kit/components/basic/RadioGroup";
import { Section } from "./ui";

export default function RadioGroupMatrix() {
  return (
    <>
      <Section title="List" note="One choice out of a few, all visible.">
        <RadioGroup legend="Billing interval" defaultValue="monthly" className="max-w-form">
          <Radio value="monthly" label="Monthly" description="Pay each month, cancel any time." />
          <Radio value="yearly" label="Yearly" description="Two months free." />
          <Radio value="invoice" label="By invoice" disabled />
        </RadioGroup>
      </Section>
      <Section title="Cards" note="For choices that need a sentence of explanation.">
        <RadioGroup legend="Plan" variant="cards" defaultValue="growth" className="max-w-reading">
          <Radio value="starter" label="Starter" description="2 seats, 100 invoices a month." />
          <Radio value="growth" label="Growth" description="8 seats, unlimited invoices, reminders." />
          <Radio value="scale" label="Scale" description="40 seats, roles, audit log." />
          <Radio value="custom" label="Custom" description="Talk to us." disabled />
        </RadioGroup>
      </Section>
    </>
  );
}
