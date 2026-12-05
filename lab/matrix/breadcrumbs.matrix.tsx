import { Breadcrumbs } from "@kit/components/structure/Breadcrumbs";
import { Case, Section } from "./ui";

const short = [{ label: "Ledgerline", href: "#" }, { label: "Invoices", href: "#" }, { label: "INV-4821" }];
const long = [
  { label: "Ledgerline", href: "#" },
  { label: "Customers", href: "#" },
  { label: "Northwind Studio", href: "#" },
  { label: "Projects", href: "#" },
  { label: "Rebrand 2027", href: "#" },
  { label: "Invoices", href: "#" },
  { label: "INV-4821" },
];

export default function BreadcrumbsMatrix() {
  return (
    <>
      <Section title="Trails" note="Each level above the page is a link; the page itself is last and not a link. On a phone only the way back shows.">
        <div className="flex flex-col gap-6">
          <Case label="Three levels">
            <Breadcrumbs items={short} />
          </Case>
          <Case label="Seven levels: the first, a menu of the middle ones, the last two">
            <Breadcrumbs items={long} />
          </Case>
          <Case label="One level">
            <Breadcrumbs items={[{ label: "Overview" }]} />
          </Case>
          <Case label="In a narrow column the last level is cut, never wrapped">
            <div className="w-64">
              <Breadcrumbs items={[{ label: "Ledgerline", href: "#" }, { label: "A very long object name that cannot fit in the column" }]} />
            </div>
          </Case>
        </div>
      </Section>
    </>
  );
}
