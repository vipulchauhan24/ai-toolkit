import { Separator } from "@kit/components/basic/Separator";
import { Case, Row, Section } from "./ui";

export default function SeparatorMatrix() {
  return (
    <>
      <Section title="Horizontal" note="Subtle between rows, default between sections.">
        <div className="flex max-w-reading flex-col gap-3">
          <Case label="subtle">
            <Separator tone="subtle" />
          </Case>
          <Case label="default">
            <Separator />
          </Case>
        </div>
      </Section>
      <Section title="Vertical" note="Stretches to the height of its row.">
        <Row>
          <span>Overview</span>
          <Separator orientation="vertical" className="h-5" />
          <span>Payments</span>
          <Separator orientation="vertical" className="h-5" />
          <span>Customers</span>
        </Row>
      </Section>
    </>
  );
}
