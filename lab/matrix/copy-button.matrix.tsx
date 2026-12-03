import { CopyButton } from "@kit/components/basic/CopyButton";
import { Case, Row, Section } from "./ui";

export default function CopyButtonMatrix() {
  return (
    <Section title="Copy" note="Named after what it copies. Press it: the icon becomes a check and the change is announced.">
      <Row>
        <Case label="ghost, sm">
          <CopyButton value="npx skills add reviewer-chimp" label="Copy install command" />
        </Case>
        <Case label="secondary, md">
          <CopyButton value="INV-4821" label="Copy invoice number" variant="secondary" size="md" />
        </Case>
        <Case label="in a row">
          <div className="flex items-center gap-1">
            <code className="rounded-chip bg-surface-raised px-2 py-1 font-mono text-meta">npx skills add reviewer-chimp</code>
            <CopyButton value="npx skills add reviewer-chimp" label="Copy command" />
          </div>
        </Case>
      </Row>
    </Section>
  );
}
