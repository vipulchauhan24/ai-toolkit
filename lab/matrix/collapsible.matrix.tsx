import { Collapsible } from "@kit/components/basic/Collapsible";
import { Section } from "./ui";

export default function CollapsibleMatrix() {
  return (
    <Section title="One section" note="Opens and closes. Several in a list that behave together are an accordion.">
      <div className="flex max-w-reading flex-col gap-4">
        <Collapsible title="Advanced options">
          <p>Reminders, retries and the webhook URL live here. Most people never need them.</p>
        </Collapsible>
        <Collapsible title="Already open" defaultOpen>
          <p>This one starts open, so its content shows on first sight.</p>
        </Collapsible>
      </div>
    </Section>
  );
}
