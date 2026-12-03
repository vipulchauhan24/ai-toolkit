import { Segmented } from "@kit/components/basic/Segmented";
import { iconProps, Moon, Sun } from "@kit/components/lib/icons";
import { Case, Row, Section } from "./ui";

export default function SegmentedMatrix() {
  return (
    <>
      <Section title="Views of the same content" note="As wide as its options; full width on a phone. One is always chosen.">
        <Row>
          <Case label="two options">
            <Segmented label="Editor mode" defaultValue="source" options={[{ value: "rich", label: "Rich text" }, { value: "source", label: "Source" }]} />
          </Case>
          <Case label="four options">
            <Segmented label="Range" defaultValue="30d" options={[{ value: "7d", label: "7 days" }, { value: "30d", label: "30 days" }, { value: "90d", label: "90 days" }, { value: "year", label: "Year" }]} />
          </Case>
          <Case label="with icons, small">
            <Segmented label="Appearance" size="sm" defaultValue="light" options={[{ value: "light", label: "Light", icon: <Sun {...iconProps} /> }, { value: "dark", label: "Dark", icon: <Moon {...iconProps} /> }]} />
          </Case>
          <Case label="one disabled">
            <Segmented label="Billing" defaultValue="monthly" options={[{ value: "monthly", label: "Monthly" }, { value: "yearly", label: "Yearly" }, { value: "custom", label: "Custom", disabled: true }]} />
          </Case>
        </Row>
      </Section>
    </>
  );
}
