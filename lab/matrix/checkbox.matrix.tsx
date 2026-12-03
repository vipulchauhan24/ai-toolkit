import { Checkbox, CheckboxGroup } from "@kit/components/basic/Checkbox";
import { Section } from "./ui";

export default function CheckboxMatrix() {
  return (
    <>
      <Section title="Single" note="The whole row is the target. A description sits under the label.">
        <div className="flex max-w-form flex-col gap-3">
          <Checkbox label="Email me about overdue invoices" name="overdue" defaultChecked />
          <Checkbox label="Send a weekly summary" description="Every Monday at 8:00, to the owner only." name="weekly" />
          <Checkbox label="Indeterminate" indeterminate name="some" />
          <Checkbox label="Disabled, unticked" disabled name="d1" />
          <Checkbox label="Disabled, ticked" disabled defaultChecked name="d2" />
        </div>
      </Section>
      <Section title="Group" note="Several answers to one question, with a legend.">
        <CheckboxGroup legend="Notify me about" defaultValue={["payments"]} className="max-w-form">
          <Checkbox label="Payments" value="payments" />
          <Checkbox label="Overdue invoices" value="overdue" />
          <Checkbox label="New customers" value="customers" />
        </CheckboxGroup>
      </Section>
    </>
  );
}
