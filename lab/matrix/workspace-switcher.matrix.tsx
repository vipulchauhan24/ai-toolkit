"use client";

import { useState } from "react";
import { WorkspaceSwitcher } from "@kit/components/structure/WorkspaceSwitcher";
import { workspaces } from "./app-data";
import { Case, Section } from "./ui";

export default function WorkspaceSwitcherMatrix({ open }: { open?: string }) {
  const [value, setValue] = useState("ledgerline");
  if (open === "menu") {
    return (
      <Section title="Menu open" note="The workspaces as radio items, the current one checked, and Create workspace under a separator.">
        <div className="h-72 w-58">
          <WorkspaceSwitcher workspaces={workspaces} value={value} onValueChange={setValue} onCreate={() => {}} defaultOpen />
        </div>
      </Section>
    );
  }
  return (
    <>
      <Section title="Switcher" note="At the head of the sidebar: the workspace's mark and name, and a menu of the others. Create is shown only when people can create one.">
        <div className="grid grid-cols-1 gap-6 tablet:grid-cols-2">
          <Case label="In a sidebar column">
            <div className="w-58">
              <WorkspaceSwitcher workspaces={workspaces} value={value} onValueChange={setValue} onCreate={() => {}} />
            </div>
          </Case>
          <Case label="Rail">
            <WorkspaceSwitcher rail workspaces={workspaces} value={value} onValueChange={setValue} />
          </Case>
          <Case label="A long name is cut, never wrapped">
            <div className="w-58">
              <WorkspaceSwitcher workspaces={[{ id: "long", name: "Northwind Studio International Holdings" }]} value="long" onValueChange={() => {}} />
            </div>
          </Case>
        </div>
      </Section>
    </>
  );
}
