import { Button } from "@kit/components/basic/Button";
import { TextLink } from "@kit/components/basic/TextLink";
import { EmptyState } from "@kit/components/feedback/EmptyState";
import { DRAWINGS, Drawing } from "@kit/components/lib/drawings";
import { FileText, iconProps, Plus } from "@kit/components/lib/icons";
import { Case, Section } from "./ui";

export default function EmptyStateMatrix() {
  return (
    <>
      <Section title="Empty state" note="What is missing, one sentence on what to do, and the action that does it. Illustrated for a whole empty screen, an icon for an empty card, one dashed line inside a section that keeps its frame.">
        <div className="grid grid-cols-1 gap-8 desktop:grid-cols-2">
          <Case label="illustrated, a first run">
            <div className="rounded-panel border border-border bg-surface">
              <EmptyState
                variant="illustrated"
                drawing="file"
                title="No invoices yet"
                description="Create your first invoice, or import the ones you already sent."
                action={
                  <Button variant="primary">
                    <Plus {...iconProps} />
                    New invoice
                  </Button>
                }
                secondary={<TextLink variant="standalone" href="#import">Import from CSV</TextLink>}
              />
            </div>
          </Case>
          <Case label="icon, an empty card">
            <div className="rounded-panel border border-border bg-surface">
              <EmptyState icon={<FileText {...iconProps} />} title="No drafts" description="Drafts you save appear here until you send them." />
            </div>
          </Case>
        </div>
        <Case label="inline, a filter with no hits">
          <EmptyState variant="inline" title="No invoices match these filters" description="Clear a filter to see more." action={<Button size="sm" variant="ghost">Clear filters</Button>} />
        </Case>
      </Section>
      <Section title="Drawings" note="Twelve line drawings in the dealt colours: faint outlines, one soft accent shape, one accent detail. They follow dark mode and every palette.">
        <div className="grid grid-cols-2 gap-4 tablet:grid-cols-4 desktop:grid-cols-6">
          {DRAWINGS.map((name) => (
            <Case key={name} label={name}>
              <div className="flex items-center justify-center rounded-panel border border-border bg-surface p-3">
                <Drawing name={name} className="w-30" />
              </div>
            </Case>
          ))}
        </div>
      </Section>
    </>
  );
}
