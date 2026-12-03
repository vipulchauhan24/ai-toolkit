import { Button } from "@kit/components/basic/Button";
import { ConfirmDialog } from "@kit/components/basic/ConfirmDialog";
import { Case, Row, Section } from "./ui";

const loss = "Its 3 files and 12 saved revisions are removed from this browser. This cannot be undone.";

export default function ConfirmDialogMatrix({ open }: { open?: string }) {
  if (open === "confirm") {
    return (
      <Section title="Open confirm dialog" note="Opened for the check.">
        <ConfirmDialog trigger={<Button variant="danger">Delete draft</Button>} title="Delete the draft new-skill?" description={loss} confirmLabel="Delete draft" defaultOpen />
      </Section>
    );
  }
  return (
    <Section title="Asks first" note="It names what will be lost. Cancel has the focus, so Enter never destroys anything.">
      <Row>
        <Case label="destructive">
          <ConfirmDialog trigger={<Button variant="danger">Delete draft</Button>} title="Delete the draft new-skill?" description={loss} confirmLabel="Delete draft" />
        </Case>
        <Case label="primary, can be undone">
          <ConfirmDialog trigger={<Button>Archive</Button>} title="Archive INV-4821?" description="It moves to the archive. You can restore it any time." confirmLabel="Archive invoice" tone="primary" />
        </Case>
      </Row>
    </Section>
  );
}
