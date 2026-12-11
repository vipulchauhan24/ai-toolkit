import { ActivityFeed, type Activity } from "@kit/components/data/ActivityFeed";
import { Bell, iconProps } from "@kit/components/lib/icons";
import { Case, Section } from "./ui";

const items: Activity[] = [
  { id: "a1", actor: { name: "Imani Okafor" }, action: "paid", object: { label: "INV-4821", href: "#inv-4821" }, time: "4:09 PM", datetime: "2026-12-11T16:09", day: "Today" },
  { id: "a2", actor: { name: "Tomás Ferreira" }, action: "commented on", object: { label: "INV-4820", href: "#inv-4820" }, time: "11:32 AM", day: "Today", detail: "The PO number is missing; can you add PO-77812 and resend?" },
  { id: "a3", icon: <Bell {...iconProps} />, action: "Reminder sent for", object: { label: "INV-4819" }, time: "9:00 AM", day: "Today" },
  { id: "a4", actor: { name: "Aiko Tanaka" }, action: "changed the due date of", object: { label: "INV-4818", href: "#inv-4818" }, time: "5:47 PM", day: "Yesterday", detail: "From 2026-12-10 to 2026-12-16" },
  { id: "a5", actor: { name: "Priya Raman" }, action: "voided", object: { label: "INV-4811" }, time: "2:15 PM", day: "Mon 8 Dec" },
];

export default function ActivityFeedMatrix() {
  return (
    <>
      <Section title="Activity feed" note="Who did what to which object, grouped by day, newest first. A person gets an avatar, the product an icon. A comment or a change sits in a quiet box under its line.">
        <div className="grid grid-cols-1 gap-8">
          <Case label="grouped by day, capped">
            <ActivityFeed label="Activity on invoices" items={items} max={4} viewAll={{ href: "#activity" }} />
          </Case>
          <Case label="loading">
            <ActivityFeed label="Activity on invoices" items={[]} loading max={3} />
          </Case>
          <Case label="empty">
            <ActivityFeed label="Activity on INV-4821" items={[]} empty="No activity on this invoice yet." />
          </Case>
        </div>
      </Section>
    </>
  );
}
