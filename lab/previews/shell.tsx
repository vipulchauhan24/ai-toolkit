"use client";

import type { ReactNode } from "react";
import { AccountMenu } from "@kit/components/structure/AccountMenu";
import { AppShell } from "@kit/components/structure/AppShell";
import { Sidebar, type NavGroup } from "@kit/components/structure/Sidebar";
import { WorkspaceSwitcher } from "@kit/components/structure/WorkspaceSwitcher";
import { FileText, House, iconProps, LayoutGrid, Settings, Users } from "@kit/components/lib/icons";

// The shell every template preview sits in: an invoicing product's sidebar, with the template's own page marked.

const pages = [
  { id: "overview", href: "/templates/overview-dashboard", label: "Overview", icon: <House {...iconProps} /> },
  { id: "invoices", href: "/templates/list-table", label: "Invoices", icon: <FileText {...iconProps} /> },
  { id: "customers", href: "/templates/record-detail", label: "Customers", icon: <Users {...iconProps} /> },
  { id: "templates", href: "/templates/editor-workspace", label: "Email templates", icon: <LayoutGrid {...iconProps} /> },
];

export function PreviewShell({ current, title, children }: { current: string; title: string; children: ReactNode }) {
  const groups: NavGroup[] = [{ items: pages.map((p) => ({ href: p.href, label: p.label, icon: p.icon, current: p.id === current })) }];
  return (
    <div className="h-dvh">
      <AppShell
        title={title}
        sidebar={
          <Sidebar
            label="Main"
            head={<WorkspaceSwitcher workspaces={[{ id: "northwind", name: "Northwind Freight" }, { id: "harbour", name: "Harbour Row" }]} value="northwind" onValueChange={() => {}} />}
            groups={groups}
            utilities={[{ href: "/templates/settings-general", label: "Settings", icon: <Settings {...iconProps} />, current: current === "settings" }]}
            foot={<AccountMenu variant="row" name="Imani Okafor" email="imani@northwind-freight.test" onSignOut={() => {}} />}
          />
        }
      >
        {children}
      </AppShell>
    </div>
  );
}
