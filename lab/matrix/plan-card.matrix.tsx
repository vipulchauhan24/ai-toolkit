import { Button } from "@kit/components/basic/Button";
import { PlanCard } from "@kit/components/data/PlanCard";
import { Section } from "./ui";

export default function PlanCardMatrix() {
  return (
    <>
      <Section title="Plan card" note="The price and its period, what the plan adds, whether the workspace is on it, and the one way to change. One plan may be recommended.">
        <div className="grid grid-cols-1 gap-4 desktop:grid-cols-3">
          <PlanCard name="Starter" price="€0" period="for one person" description="Send invoices and take card payments." features={["5 invoices a month", "Card payments", "Email reminders"]} action={<Button>Switch to Starter</Button>} />
          <PlanCard name="Team" price="€49" period="per seat a month" description="For a finance team that shares the work." features={["Unlimited invoices", "Up to 10 seats", "Bank transfers and direct debit", "Accounting sync"]} current footnote="Renews on 1 January" action={<Button variant="ghost">Manage billing</Button>} />
          <PlanCard name="Business" price="€99" period="per seat a month" description="Approvals, audit and more seats." features={["Everything in Team", "Unlimited seats", "Approval rules", "Audit log and SSO"]} recommended action={<Button variant="primary">Upgrade to Business</Button>} footnote="Billed yearly" />
        </div>
      </Section>
    </>
  );
}
