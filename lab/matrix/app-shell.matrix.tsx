"use client";

import { Button } from "@kit/components/basic/Button";
import { Bell, iconProps } from "@kit/components/lib/icons";
import { AccountMenu } from "@kit/components/structure/AccountMenu";
import { AppShell, type AppShellVariant } from "@kit/components/structure/AppShell";
import { Breadcrumbs } from "@kit/components/structure/Breadcrumbs";
import { PageHeader } from "@kit/components/structure/PageHeader";
import { Sidebar } from "@kit/components/structure/Sidebar";
import { NotificationsButton, TopBar, TopBarSearch } from "@kit/components/structure/TopBar";
import { WorkspaceSwitcher } from "@kit/components/structure/WorkspaceSwitcher";
import { IdentityTile } from "@kit/components/basic/IdentityTile";
import { groups, person, railGroups, utilities, workspaces } from "./app-data";
import { Frame } from "./frame";
import { Section } from "./ui";

function Screen() {
  return (
    <div className="flex flex-col gap-4 p-6">
      <PageHeader level={2} title="Overview" description="The canvas scrolls inside the shell; the chrome stays." primary={<Button variant="primary">New invoice</Button>} />
      <p className="text-body text-text-muted">Twelve invoices are waiting for payment, four of them overdue.</p>
    </div>
  );
}

function Shell({ variant, open }: { variant: AppShellVariant; open: boolean }) {
  const rail = variant === "rail";
  const sidebar = (
    <Sidebar
      rail={rail}
      label={`Main, ${variant} shell`}
      head={<WorkspaceSwitcher rail={rail} workspaces={workspaces} value="ledgerline" onValueChange={() => {}} />}
      groups={rail ? railGroups : groups}
      utilities={utilities}
      foot={<AccountMenu variant="row" rail={rail} name={person.name} email={person.email} onSignOut={() => {}} />}
    />
  );
  const bar = (
    <TopBar
      tall={variant === "ruled"}
      start={variant === "top" ? <TopLinks /> : <Breadcrumbs items={[{ label: "Ledgerline", href: "#" }, { label: "Overview" }]} />}
      search={variant === "top" ? undefined : <TopBarSearch onOpen={() => {}} shortcut={["Ctrl", "K"]} />}
      end={
        <>
          <NotificationsButton count={3} onClick={() => {}} />
          <AccountMenu name={person.name} email={person.email} onSignOut={() => {}} />
        </>
      }
    />
  );
  return (
    <AppShell
      variant={variant}
      main={false}
      defaultMenuOpen={open}
      title="Overview"
      mobileAction={
        <Button iconOnly variant="ghost" aria-label="Notifications">
          <Bell {...iconProps} />
        </Button>
      }
      sidebar={variant === "top" ? undefined : sidebar}
      menu={variant === "top" ? <TopLinks stacked /> : undefined}
      topBar={variant === "open" || variant === "rail" ? undefined : bar}
    >
      <Screen />
    </AppShell>
  );
}

function TopLinks({ stacked = false }: { stacked?: boolean }) {
  const links = ["Overview", "Invoices", "Customers"];
  return (
    <nav aria-label={stacked ? "Main, menu" : "Main, top shell"} className={stacked ? "flex flex-col gap-1" : "flex items-center gap-4"}>
      {!stacked ? <IdentityTile name="Ledgerline" size="sm" /> : null}
      {links.map((l) => (
        <a key={l} href={`#${l.toLowerCase()}`} className="rounded-control px-2 py-1 text-body font-semibold text-text-muted hover:text-text pointer-coarse:min-h-11 pointer-coarse:py-3">
          {l}
        </a>
      ))}
    </nav>
  );
}

const shells: { variant: AppShellVariant; title: string; note: string }[] = [
  { variant: "open", title: "Open plane", note: "The sidebar sits on the page ground with one hairline between it and the canvas. No top bar: the page header starts about 32px from the top." },
  { variant: "framed", title: "Tinted frame, white sheet", note: "Sidebar and top bar share one tinted ground; the page lives on a white sheet inset 8px from the right and bottom edges." },
  { variant: "ruled", title: "Ruled T-frame", note: "A 64px top bar across the whole width, divided from the sidebar and the canvas by 1px rules." },
  { variant: "rail", title: "Icon rail", note: "A 56px rail of icons with tooltips. For five destinations or fewer, when the width matters." },
  { variant: "top", title: "No sidebar", note: "A top bar over a centred column. For products with few destinations." },
];

export default function AppShellMatrix({ open }: { open?: string }) {
  return (
    <>
      {shells.map((s, i) => (
        <Section key={s.variant} title={s.title} note={`${s.note} Below 1100px the chrome folds into a 48px bar with a menu button.`}>
          <Frame>
            <Shell variant={s.variant} open={open === "menu" && i === 0} />
          </Frame>
        </Section>
      ))}
    </>
  );
}
