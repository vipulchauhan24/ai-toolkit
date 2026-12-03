import { Switch } from "@kit/components/basic/Switch";
import { Section } from "./ui";

export default function SwitchMatrix() {
  return (
    <Section title="Settings rows" note="The label on the left, the switch on the right. A switch takes effect when it is flipped.">
      <div className="flex max-w-form flex-col gap-4">
        <Switch label="Email me about overdue invoices" description="Sent the morning after the due date." name="a" defaultChecked />
        <Switch label="Send reminders to customers" name="b" />
        <Switch label="Two-step sign-in" description="Locked by your workspace owner." name="c" disabled defaultChecked />
        <Switch label="Weekly summary" name="d" disabled />
      </div>
    </Section>
  );
}
