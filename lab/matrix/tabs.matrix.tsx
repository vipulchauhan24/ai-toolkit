import { Tabs } from "@kit/components/basic/Tabs";
import { Section } from "./ui";

const tabs = [
  { value: "all", label: "All", count: 27, content: <p className="text-body text-text-muted">27 invoices, newest first.</p> },
  { value: "open", label: "Open", count: 12, content: <p className="text-body text-text-muted">12 invoices waiting for payment.</p> },
  { value: "overdue", label: "Overdue", count: 4, content: <p className="text-body text-text-muted">4 invoices past their due date.</p> },
  { value: "paid", label: "Paid", content: <p className="text-body text-text-muted">Paid invoices.</p> },
  { value: "archived", label: "Archived", disabled: true, content: null },
];

export default function TabsMatrix() {
  return (
    <>
      <Section title="Underline" note="On a full-width rule, with a 2px indicator. Arrow keys move between tabs. Counts are computed from the rows in view.">
        <Tabs label="Invoice status" tabs={tabs} />
      </Section>
      <Section title="Pill" note="For tabs inside a panel or a toolbar.">
        <Tabs label="Invoice status, pill" variant="pill" tabs={tabs.slice(0, 4)} />
      </Section>
    </>
  );
}
