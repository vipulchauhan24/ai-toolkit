"use client";

import { AccountMenu } from "@kit/components/structure/AccountMenu";
import { person } from "./app-data";
import { Case, Section } from "./ui";

export default function AccountMenuMatrix({ open }: { open?: string }) {
  if (open === "menu") {
    return (
      <Section title="Menu open" note="The person, their own pages, the theme (the current one checked) and sign out.">
        <div className="flex h-96 justify-end">
          <AccountMenu name={person.name} email={person.email} onSignOut={() => {}} defaultOpen items={[{ label: "Profile" }, { label: "Account settings" }]} />
        </div>
      </Section>
    );
  }
  return (
    <>
      <Section title="Forms" note="The avatar alone sits at the right of the top bar; the row form, with the name and email, sits at the foot of the sidebar. Both open the same menu: the person, their own pages, the theme, sign out.">
        <div className="grid grid-cols-1 gap-6 tablet:grid-cols-3">
          <Case label="Avatar, for the top bar">
            <AccountMenu name={person.name} email={person.email} onSignOut={() => {}} items={[{ label: "Profile" }, { label: "Account settings" }]} />
          </Case>
          <Case label="Row, for the sidebar foot">
            <div className="w-58">
              <AccountMenu variant="row" name={person.name} email={person.email} onSignOut={() => {}} />
            </div>
          </Case>
          <Case label="Rail">
            <AccountMenu rail variant="row" name={person.name} email={person.email} onSignOut={() => {}} />
          </Case>
        </div>
      </Section>
      <Section title="Long names" note="A name or an email that does not fit is cut with an ellipsis, never wrapped.">
        <div className="w-58">
          <AccountMenu variant="row" name="Bartholomew Featherstonehaugh-Smythe" email="bartholomew.featherstonehaugh@very-long-domain.example" onSignOut={() => {}} />
        </div>
      </Section>
    </>
  );
}
