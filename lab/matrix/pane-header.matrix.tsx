import { Button } from "@kit/components/basic/Button";
import { FileText, iconProps, Plus, Search } from "@kit/components/lib/icons";
import { PaneHeader } from "@kit/components/structure/PaneHeader";
import { Case, Section } from "./ui";

export default function PaneHeaderMatrix() {
  return (
    <>
      <Section title="Pane header" note="48px in every pane, so the rules line up across a workspace. A title, an optional icon, and up to three icon actions, each with a name.">
        <div className="grid grid-cols-1 gap-6 tablet:grid-cols-2">
          <Case label="Title only">
            <div className="rounded-panel border border-border">
              <PaneHeader title="Invoices" />
            </div>
          </Case>
          <Case label="With an icon and actions">
            <div className="rounded-panel border border-border">
              <PaneHeader
                title="Invoices"
                icon={<FileText {...iconProps} />}
                actions={
                  <>
                    <Button iconOnly variant="ghost" size="sm" aria-label="Search invoices">
                      <Search {...iconProps} />
                    </Button>
                    <Button iconOnly variant="ghost" size="sm" aria-label="New invoice">
                      <Plus {...iconProps} />
                    </Button>
                  </>
                }
              />
            </div>
          </Case>
          <Case label="A long title is cut, never wrapped">
            <div className="w-64 rounded-panel border border-border">
              <PaneHeader title="Quarterly revenue reconciliation for the northern region" />
            </div>
          </Case>
        </div>
      </Section>
    </>
  );
}
