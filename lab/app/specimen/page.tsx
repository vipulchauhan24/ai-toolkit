import { Avatar, AvatarGroup } from "@kit/components/basic/Avatar";
import { Badge, StatusPill } from "@kit/components/basic/Badge";
import { Button } from "@kit/components/basic/Button";
import { Checkbox } from "@kit/components/basic/Checkbox";
import { IdentityTile } from "@kit/components/basic/IdentityTile";
import { Progress } from "@kit/components/basic/Progress";
import { Select } from "@kit/components/basic/Select";
import { Switch } from "@kit/components/basic/Switch";
import { Tabs } from "@kit/components/basic/Tabs";
import { Tag } from "@kit/components/basic/Tag";
import { TextInput } from "@kit/components/basic/TextInput";
import { FileText, House, iconProps, Inbox, Search, Settings, Users } from "@kit/components/lib/icons";
import { AppShell } from "@kit/components/structure/AppShell";
import { Cluster, Container, Grid, Stack } from "@kit/components/structure/Layout";
import { PageHeader } from "@kit/components/structure/PageHeader";
import { SectionHeader } from "@kit/components/structure/SectionHeader";
import { Sidebar } from "@kit/components/structure/Sidebar";

// One look across the kit's key parts, as a single screen. The lab exports it as shared/kit/specimen/specimen.html (node
// scripts/export-specimen.mjs): a static page that a dealt look is applied to (specimen.mjs) and shot, so a look is judged on
// a real screen and not on a swatch. It holds no handlers: it has to render as plain markup.

export const metadata = { title: "Specimen | UI kit lab" };

const rows: { id: string; customer: string; due: string; amount: string; status: "success" | "warning" | "error" | "info" | "neutral"; word: string }[] = [
  { id: "INV-4821", customer: "Northwind Studio", due: "2026-11-28", amount: "$4,820.00", status: "error", word: "Overdue" },
  { id: "INV-4820", customer: "Harbour Row", due: "2026-12-04", amount: "$1,260.00", status: "warning", word: "Due soon" },
  { id: "INV-4819", customer: "Fernhill Dental", due: "2026-12-09", amount: "$2,175.50", status: "info", word: "Sent" },
  { id: "INV-4818", customer: "Northwind Studio", due: "2026-11-20", amount: "$980.00", status: "success", word: "Paid" },
  { id: "INV-4817", customer: "Quayside Bakery", due: "2026-12-15", amount: "$312.40", status: "neutral", word: "Draft" },
];

const figures = [
  { label: "Open", value: "$8,255.50", note: "12 invoices" },
  { label: "Overdue", value: "$4,820.00", note: "4 invoices, oldest 9 days" },
  { label: "Paid this month", value: "$18,430.00", note: "27 invoices" },
  { label: "Average days to pay", value: "11.4", note: "down from 13.1 in October" },
];

function Table() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-144 border-collapse text-body">
        <thead>
          <tr className="border-b border-border text-meta text-text-muted">
            <th scope="col" className="h-10 px-3 text-left font-normal">Invoice</th>
            <th scope="col" className="h-10 px-3 text-left font-normal">Customer</th>
            <th scope="col" className="h-10 px-3 text-left font-normal">Due</th>
            <th scope="col" className="h-10 px-3 text-right font-normal">Amount</th>
            <th scope="col" className="h-10 px-3 text-left font-normal">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-border-subtle">
              <td className="h-(--row-h) px-3 font-mono text-meta text-text">{r.id}</td>
              <td className="h-(--row-h) px-3 text-text">{r.customer}</td>
              <td className="h-(--row-h) px-3 tabular-nums text-text-muted">{r.due}</td>
              <td className="h-(--row-h) px-3 text-right tabular-nums text-text">{r.amount}</td>
              <td className="h-(--row-h) px-3">
                <StatusPill status={r.status}>{r.word}</StatusPill>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Specimen() {
  return (
    <div className="h-dvh">
      <AppShell
        title="Overview"
        sidebar={
          <Sidebar
            head={
              <div className="flex h-10 items-center gap-2 px-2 text-body font-medium text-text">
                <IdentityTile name="Harbour Row" size="sm" />
                Harbour Row
              </div>
            }
            groups={[
              {
                items: [
                  { href: "#overview", label: "Overview", icon: <House {...iconProps} />, current: true },
                  { href: "#invoices", label: "Invoices", icon: <FileText {...iconProps} /> },
                  { href: "#requests", label: "Requests", icon: <Inbox {...iconProps} />, count: 5 },
                  { href: "#customers", label: "Customers", icon: <Users {...iconProps} /> },
                ],
              },
            ]}
            utilities={[{ href: "#settings", label: "Settings", icon: <Settings {...iconProps} /> }]}
          />
        }
      >
        <Container size="page" className="py-8">
          <Stack gap="section">
            <PageHeader
              title="Overview"
              description="What is waiting for payment, and what is late, for the last 30 days."
              primary={<Button variant="primary">New invoice</Button>}
              secondary={<Button>Send reminders</Button>}
            />

            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-panel border border-border bg-border tablet:grid-cols-2 desktop:grid-cols-4">
              {figures.map((f) => (
                <div key={f.label} className="flex flex-col gap-1 bg-surface p-(--card-pad)">
                  <span className="text-meta text-text-muted">{f.label}</span>
                  <span className="text-figure font-semibold tabular-nums text-text">{f.value}</span>
                  <span className="text-meta text-text-muted">{f.note}</span>
                </div>
              ))}
            </div>

            <Stack gap="panel">
              <SectionHeader title="Invoices" count={27} action={<Button variant="ghost">View all</Button>} />
              <Tabs
                label="Invoice status"
                tabs={[
                  { value: "all", label: "All", count: 27, content: <Table /> },
                  { value: "open", label: "Open", count: 12, content: <Table /> },
                  { value: "overdue", label: "Overdue", count: 4, content: <Table /> },
                ]}
              />
            </Stack>

            <Grid columns={2}>
              <Stack gap="md">
                <SectionHeader title="Find and filter" />
                <TextInput label="Search invoices" placeholder="Number or customer" prefix={<Search {...iconProps} />} />
                <Select label="Status" placeholder="Any status" options={[{ value: "open", label: "Open" }, { value: "overdue", label: "Overdue" }, { value: "paid", label: "Paid" }]} />
                <Checkbox label="Only invoices I created" defaultChecked />
                <Switch label="Email me about overdue invoices" description="One message a day, at 9:00." defaultChecked />
                <Cluster gap="sm">
                  <Button>Apply filters</Button>
                  <Button variant="ghost">Reset</Button>
                  <Button variant="danger">Delete draft</Button>
                </Cluster>
              </Stack>

              <Stack gap="md">
                <SectionHeader title="Storage and people" />
                <Progress label="Attachments" value={64} ends={["0", "20 GB"]} />
                <Cluster gap="sm">
                  <Badge tone="accent">Pro plan</Badge>
                  <Badge>Billing monthly</Badge>
                  <Tag>Northwind Studio</Tag>
                  <Tag>EU West</Tag>
                </Cluster>
                <AvatarGroup people={[{ name: "Ada Okafor" }, { name: "Jonas Weber" }, { name: "Mei Tanaka" }, { name: "Sam Rivera" }]} />
                <Cluster gap="sm">
                  <Avatar name="Ada Okafor" size="lg" />
                  <Avatar name="Jonas Weber" size="md" />
                  <Avatar name="Mei Tanaka" size="sm" />
                </Cluster>
              </Stack>
            </Grid>
          </Stack>
        </Container>
      </AppShell>
    </div>
  );
}
