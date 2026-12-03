import { NumberField } from "@kit/components/basic/NumberField";
import { Section } from "./ui";

const column = "grid w-full grid-cols-1 gap-4 tablet:grid-cols-2";

export default function NumberFieldMatrix() {
  return (
    <>
      <Section title="Steppers" note="Typing, the arrow keys and the buttons all work. The value stays inside min and max.">
        <div className={column}>
          <NumberField label="Seats" defaultValue={8} min={1} max={40} description="Between 1 and 40." name="seats" />
          <NumberField label="Reminder after (days)" defaultValue={14} min={1} max={60} optional name="days" />
          <NumberField label="Amount" defaultValue={1250} step={50} format={{ style: "currency", currency: "USD" }} name="amount" />
          <NumberField label="Seats" defaultValue={0} min={1} error="Choose at least 1 seat." name="bad" />
        </div>
      </Section>
      <Section title="Sizes and disabled">
        <div className={column}>
          <NumberField label="Medium" size="md" defaultValue={3} />
          <NumberField label="Small" size="sm" defaultValue={3} />
          <NumberField label="Locked" disabled defaultValue={8} />
        </div>
      </Section>
    </>
  );
}
