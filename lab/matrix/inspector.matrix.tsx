"use client";

import { Button } from "@kit/components/basic/Button";
import { StatusPill } from "@kit/components/basic/Badge";
import { Ellipsis, iconProps } from "@kit/components/lib/icons";
import { Inspector, InspectorSection } from "@kit/components/structure/Inspector";
import { Frame } from "./frame";
import { Section } from "./ui";

const facts = [
  ["Customer", "Northwind Studio"],
  ["Issued", "2026-11-14"],
  ["Due", "2026-11-28"],
  ["Amount", "$4,820.00"],
];

export default function InspectorMatrix() {
  return (
    <>
      <Section title="Inspector" note="The details of the selected object beside the work: a head, a body that scrolls, a foot. 384px as a column of Panes; the full width in a sheet or under the main column on a phone.">
        <div className="w-full max-w-96">
          <Frame>
            <Inspector
              title="INV-4821"
              onClose={() => {}}
              actions={
                <Button iconOnly variant="ghost" size="sm" aria-label="More actions">
                  <Ellipsis {...iconProps} />
                </Button>
              }
              footer={
                <>
                  <Button>Download</Button>
                  <Button variant="primary">Send reminder</Button>
                </>
              }
            >
              <InspectorSection title="Status">
                <div>
                  <StatusPill status="warning">Overdue</StatusPill>
                </div>
              </InspectorSection>
              <InspectorSection title="Details">
                <dl className="flex flex-col gap-2 text-body">
                  {facts.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <dt className="text-text-muted">{k}</dt>
                      <dd className="text-text tabular-nums">{v}</dd>
                    </div>
                  ))}
                </dl>
              </InspectorSection>
              <InspectorSection title="Notes">
                <p className="text-body text-text-muted">Reminder sent on 2026-11-30. The customer asked for a copy of the purchase order before paying.</p>
              </InspectorSection>
              <InspectorSection title="History">
                <ul className="flex flex-col gap-2 text-body text-text-muted">
                  <li>Created, 2026-11-14</li>
                  <li>Sent, 2026-11-14</li>
                  <li>Viewed by the customer, 2026-11-15</li>
                  <li>Reminder sent, 2026-11-30</li>
                </ul>
              </InspectorSection>
            </Inspector>
          </Frame>
        </div>
      </Section>
    </>
  );
}
