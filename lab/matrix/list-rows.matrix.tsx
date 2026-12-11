import { Avatar } from "@kit/components/basic/Avatar";
import { Button } from "@kit/components/basic/Button";
import { ListRows } from "@kit/components/data/ListRows";
import { FileText, iconProps } from "@kit/components/lib/icons";
import { invoices, money, statusPill } from "./table-data";
import { Case, Section } from "./ui";

const recent = invoices.slice(0, 8).map((r) => ({
  id: r.id,
  title: r.customer,
  meta: `${r.id} · due ${r.due}`,
  leading: <Avatar name={r.contact} size="sm" />,
  status: statusPill(r.status),
  value: money(r.amount),
  href: `#${r.id}`,
}));

export default function ListRowsMatrix() {
  return (
    <>
      <Section title="List rows" note="A fixed leading slot so every name starts on one edge, the name in ink, a grey second line, one status, the figure at the right.">
        <div className="grid grid-cols-1 gap-8">
          <Case label="two lines, capped with view all">
            <ListRows label="Recent invoices" rows={recent} max={4} viewAll={{ href: "#invoices", total: 1284, noun: "invoice" }} />
          </Case>
          <Case label="one line, icon, action, no dividers">
            <ListRows
              label="Exports"
              dividers={false}
              rows={invoices.slice(0, 4).map((r, i) => ({
                id: r.id,
                title: `${r.id}.pdf`,
                leading: <FileText {...iconProps} />,
                current: i === 1,
                action: (
                  <Button size="sm" variant="ghost">
                    Download
                  </Button>
                ),
              }))}
            />
          </Case>
          <Case label="loading">
            <ListRows label="Recent invoices" rows={recent} max={3} loading />
          </Case>
          <Case label="empty">
            <ListRows label="Recent invoices" rows={[]} empty="No invoices sent yet. Send your first one to see it here." />
          </Case>
        </div>
      </Section>
    </>
  );
}
