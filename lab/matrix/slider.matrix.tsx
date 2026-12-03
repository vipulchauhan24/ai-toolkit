import { Slider } from "@kit/components/basic/Slider";
import { Section } from "./ui";

export default function SliderMatrix() {
  return (
    <Section title="Single and range" note="The value sits beside the label. A range names each thumb.">
      <div className="flex max-w-form flex-col gap-6">
        <Slider label="Reminder after (days)" defaultValue={14} min={1} max={60} />
        <Slider label="Invoice amount" defaultValue={[250, 4000]} min={0} max={10000} step={50} thumbLabels={["Lowest amount", "Highest amount"]} />
        <Slider label="Locked" defaultValue={30} disabled />
      </div>
    </Section>
  );
}
