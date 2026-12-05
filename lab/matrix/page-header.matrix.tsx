"use client";

import { Button } from "@kit/components/basic/Button";
import { IdentityTile } from "@kit/components/basic/IdentityTile";
import { StatusPill } from "@kit/components/basic/Badge";
import { Breadcrumbs } from "@kit/components/structure/Breadcrumbs";
import { PageHeader } from "@kit/components/structure/PageHeader";
import { Section } from "./ui";

const more = [{ label: "Duplicate" }, { label: "Download PDF" }, { type: "separator" as const }, { label: "Delete", tone: "danger" as const }];

export default function PageHeaderMatrix() {
  return (
    <>
      <Section title="Plain" note="A noun, one grey line about the data, and the one primary action. The title is 24px; a screen has one h1 (these pages use h2 because the lab page already has one).">
        <PageHeader level={2} title="Overview" description="Revenue and what is waiting for payment, for the last 30 days." primary={<Button variant="primary">New invoice</Button>} />
      </Section>
      <Section title="Identity" note="The object's mark, its key facts, and an ID cut to eight characters with a copy button.">
        <PageHeader
          level={2}
          variant="identity"
          eyebrow={<Breadcrumbs items={[{ label: "Customers", href: "#" }, { label: "Northwind Studio" }]} />}
          mark={<IdentityTile name="Northwind Studio" size="xl" />}
          title="Northwind Studio"
          details={[
            { label: "Owner", value: "Ada Okafor" },
            { label: "Customer since", value: "2025-03-14" },
            { label: "Region", value: "EU West" },
          ]}
          copyId="cus_4f8a21c9d07b4e3e"
          secondary={<Button>Edit</Button>}
          more={[{ label: "Edit" }]}
          primary={<Button variant="primary">New invoice</Button>}
        />
      </Section>
      <Section title="Work" note="A status beside the title, a freshness stamp, secondary actions as buttons from tablet up and in a kebab on a phone.">
        <PageHeader
          level={2}
          variant="work"
          title="INV-4821"
          status={<StatusPill status="warning">Overdue</StatusPill>}
          details={[
            { label: "Customer", value: "Northwind Studio" },
            { label: "Due", value: "2026-11-28" },
          ]}
          freshness="Updated 4:09 PM"
          secondary={
            <>
              <Button>Duplicate</Button>
              <Button>Download PDF</Button>
            </>
          }
          more={more}
          primary={<Button variant="primary">Send reminder</Button>}
        />
      </Section>
      <Section title="A long title is cut, never wrapped">
        <div className="w-full max-w-80">
          <PageHeader level={2} title="Quarterly revenue reconciliation for the northern region" primary={<Button variant="primary">Open</Button>} />
        </div>
      </Section>
    </>
  );
}
