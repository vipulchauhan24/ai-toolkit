"use client";

import { Sidebar } from "@kit/components/structure/Sidebar";
import { AccountMenu } from "@kit/components/structure/AccountMenu";
import { WorkspaceSwitcher } from "@kit/components/structure/WorkspaceSwitcher";
import { groups, person, railGroups, utilities, workspaces } from "./app-data";
import { Frame } from "./frame";
import { Section } from "./ui";

export default function SidebarMatrix() {
  return (
    <>
      <Section title="Labelled sidebar" note="232px wide. Nav items on a 34px pitch; the current one is a neutral pill. A count only on a queue that needs action. A group label is sentence case, grey, with air above; a group can fold.">
        <div className="w-58">
          <Frame>
            <Sidebar
              head={<WorkspaceSwitcher workspaces={workspaces} value="ledgerline" onValueChange={() => {}} />}
              groups={groups}
              utilities={utilities}
              foot={<AccountMenu variant="row" name={person.name} email={person.email} onSignOut={() => {}} />}
            />
          </Frame>
        </div>
      </Section>
      <Section title="Icon rail" note="56px. Icons only, each with a tooltip and an accessible name; groups are split by a short hairline.">
        <div className="w-14">
          <Frame>
            <Sidebar
              rail
              head={<WorkspaceSwitcher rail workspaces={workspaces} value="ledgerline" onValueChange={() => {}} />}
              groups={railGroups}
              utilities={utilities}
              foot={<AccountMenu rail name={person.name} email={person.email} onSignOut={() => {}} />}
            />
          </Frame>
        </div>
      </Section>
    </>
  );
}
