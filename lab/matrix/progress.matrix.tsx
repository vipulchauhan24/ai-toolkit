import { Meter, Progress, ProgressRing } from "@kit/components/basic/Progress";
import { Case, Row, Section } from "./ui";

export default function ProgressMatrix() {
  return (
    <>
      <Section title="Progress" note="The fill is the true ratio. Both ends are labelled.">
        <div className="grid max-w-reading grid-cols-1 gap-6">
          <Progress label="Setup" value={67} ends={["0", "100%"]} />
          <Progress label="Upload" value={0} tone="accent" />
          <Progress label="Export" value={100} tone="success" />
        </div>
      </Section>
      <Section title="Meter" note="A reading inside a limit. The fill colour shows how near the limit it is.">
        <div className="grid max-w-reading grid-cols-1 gap-6">
          <Meter label="Seats used" value={5} max={8} ends={["0", "8"]} />
          <Meter label="Storage used" value={17.4} max={20} tone="warning" ends={["0", "20 GB"]} />
          <Meter label="API calls" value={20} max={20} tone="error" ends={["0", "20k"]} />
        </div>
      </Section>
      <Section title="Ring" note="Three to five parts of a whole, or one share. The total sits in the centre.">
        <Row>
          <Case label="sm">
            <ProgressRing label="Setup" value={67} size="sm">
              67%
            </ProgressRing>
          </Case>
          <Case label="md">
            <ProgressRing label="Seats used" value={5} max={8} tone="success">
              5/8
            </ProgressRing>
          </Case>
          <Case label="lg">
            <ProgressRing label="Storage used" value={87} size="lg" tone="warning">
              87%
            </ProgressRing>
          </Case>
        </Row>
      </Section>
    </>
  );
}
