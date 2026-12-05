"use client";

import { Button } from "@kit/components/basic/Button";
import { AccountMenu } from "@kit/components/structure/AccountMenu";
import { Breadcrumbs } from "@kit/components/structure/Breadcrumbs";
import { NotificationsButton, TopBar, TopBarSearch } from "@kit/components/structure/TopBar";
import { person } from "./app-data";
import { Section } from "./ui";

const crumbs = [{ label: "Ledgerline", href: "#" }, { label: "Invoices", href: "#" }, { label: "INV-4821" }];

export default function TopBarMatrix() {
  return (
    <>
      <Section title="Default, 48px" note="On the chrome, no rule. It holds something real: where you are, one search, and the person. Shown from 1100px; below that AppShell folds it away.">
        <div className="rounded-panel border border-border bg-surface-raised">
          <TopBar
            start={<Breadcrumbs items={crumbs} />}
            search={<TopBarSearch onOpen={() => {}} shortcut={["Ctrl", "K"]} />}
            end={
              <>
                <NotificationsButton count={3} onClick={() => {}} />
                <AccountMenu name={person.name} email={person.email} onSignOut={() => {}} />
              </>
            }
          />
        </div>
      </Section>
      <Section title="Tall, 64px with a rule" note="For the ruled shell.">
        <div className="rounded-panel border border-border">
          <TopBar tall className="border-b border-border" start={<span className="text-body font-semibold">Ledgerline</span>} search={<TopBarSearch onOpen={() => {}} placeholder="Search invoices" />} end={<NotificationsButton onClick={() => {}} />} />
        </div>
      </Section>
      <Section title="Start and end only" note="No search: the bar still carries the object's name and its one action.">
        <div className="rounded-panel border border-border">
          <TopBar start={<span className="text-body font-semibold">INV-4821</span>} end={<Button variant="primary">Send</Button>} />
        </div>
      </Section>
    </>
  );
}
