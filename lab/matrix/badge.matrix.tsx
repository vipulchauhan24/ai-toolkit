import { Badge, StatusPill } from "@kit/components/basic/Badge";
import { Case, Row, Section } from "./ui";

const tones = ["neutral", "accent", "success", "warning", "error", "info"] as const;

export default function BadgeMatrix() {
  return (
    <>
      <Section title="Badge" note="A pale tint with dark text of the same hue. Inside rows and beside a value only.">
        <Row>
          {tones.map((tone) => (
            <Case key={tone} label={tone}>
              <Badge tone={tone}>{tone === "accent" ? "New" : tone[0]!.toUpperCase() + tone.slice(1)}</Badge>
            </Case>
          ))}
        </Row>
      </Section>
      <Section title="Status pill" note="A state, with an icon and a word. One status mark per row.">
        <Row>
          <StatusPill status="success">Paid</StatusPill>
          <StatusPill status="warning">Due in 3 days</StatusPill>
          <StatusPill status="error">Overdue</StatusPill>
          <StatusPill status="info">Sent</StatusPill>
          <StatusPill status="neutral">Draft</StatusPill>
        </Row>
      </Section>
      <Section title="Beside a value" note="Never squeezed: it keeps its size and the row wraps.">
        <Row>
          <span className="font-medium">INV-4821</span>
          <StatusPill status="success">Paid</StatusPill>
          <span className="text-text-muted tabular-nums">$6,400.00</span>
        </Row>
      </Section>
    </>
  );
}
