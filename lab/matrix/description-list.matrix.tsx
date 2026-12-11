import { DescriptionList } from "@kit/components/data/DescriptionList";
import { Case, Section } from "./ui";

const facts = [
  { label: "Customer", value: "Northwind Freight" },
  { label: "Customer ID", value: "cus_8Hq2Lx0", copy: "cus_8Hq2Lx0", mono: true },
  { label: "Billing email", value: "accounts@northwind-freight.test", copy: "accounts@northwind-freight.test" },
  { label: "Payment terms", value: "Net 30" },
  { label: "Tax number", value: null },
  { label: "Created", value: "2025-03-14" },
];

export default function DescriptionListMatrix() {
  return (
    <>
      <Section title="Description list" note="Label and value pairs. A missing value is a grey dash; IDs are monospace and copy.">
        <div className="grid grid-cols-1 gap-8">
          <Case label="rows, for a panel">
            <DescriptionList items={facts} />
          </Case>
          <Case label="grid, for a record header">
            <DescriptionList items={facts} layout="grid" columns={3} />
          </Case>
        </div>
      </Section>
    </>
  );
}
