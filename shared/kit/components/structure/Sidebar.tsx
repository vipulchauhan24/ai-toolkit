"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { ChevronDown, iconProps } from "../lib/icons";
import { ring, ringInset } from "../lib/styles";
import { Tooltip } from "../basic/Tooltip";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type NavItem = {
  href: string;
  label: string;
  /** A 16px icon from lib/icons. Required in a rail, where it is all there is. */
  icon?: ReactNode;
  /** Only on a queue that needs action, and only when the noun is clear from the label: "Requests 5". */
  count?: number;
  /** The screen the person is on. Exactly one item at a time. */
  current?: boolean;
};

export type NavGroup = {
  /** A sentence-case label. Leave it out for the first group. */
  label?: string;
  items: NavItem[];
  /** The group opens and closes. Use it for a long list of pinned items or projects. */
  collapsible?: boolean;
  defaultOpen?: boolean;
};

export type SidebarProps = {
  /** The product's mark and name, or a WorkspaceSwitcher. A sidebar always says whose product it is. */
  head: ReactNode;
  groups: NavGroup[];
  /** Settings and help, pinned to the bottom. */
  utilities?: NavItem[];
  /** The signed-in person: an AccountMenu in its row form. */
  foot?: ReactNode;
  /** An icon rail: icons only, each with a tooltip and a name. For five destinations or fewer. */
  rail?: boolean;
  /** Names the navigation for screen readers. */
  label?: string;
  /** Layout only. */
  className?: string;
};

const row =
  "flex h-(--nav-row-h) items-center gap-3 rounded-control px-2 text-body text-text-muted transition-colors duration-(--motion-duration-color) ease-hover hover:bg-surface-raised hover:text-text aria-[current=page]:bg-surface-active aria-[current=page]:text-text pointer-coarse:min-h-11";

function Item({ item, rail }: { item: NavItem; rail: boolean }) {
  const link = (
    <a href={item.href} aria-current={item.current ? "page" : undefined} aria-label={rail ? item.label : undefined} className={cx(row, rail && "justify-center px-0", ringInset)}>
      {item.icon ? <span className="flex size-4 flex-none items-center justify-center">{item.icon}</span> : null}
      {rail ? null : <span className="min-w-0 flex-1 truncate">{item.label}</span>}
      {!rail && item.count !== undefined ? <span className="flex-none text-meta tabular-nums text-text-muted">{item.count}</span> : null}
    </a>
  );
  return rail ? (
    <Tooltip content={item.label} side="right">
      {link}
    </Tooltip>
  ) : (
    link
  );
}

function List({ items, rail }: { items: NavItem[]; rail: boolean }) {
  return (
    <ul className="flex flex-col gap-0.5">
      {items.map((item) => (
        <li key={item.href}>
          <Item item={item} rail={rail} />
        </li>
      ))}
    </ul>
  );
}

function Group({ group, rail }: { group: NavGroup; rail: boolean }) {
  if (rail || !group.label) return <List items={group.items} rail={rail} />;
  if (!group.collapsible) {
    return (
      <div className="flex flex-col gap-1">
        <p className="px-2 text-meta text-text-muted">{group.label}</p>
        <List items={group.items} rail={false} />
      </div>
    );
  }
  return (
    <Collapsible.Root defaultOpen={group.defaultOpen ?? true} className="flex flex-col gap-1">
      <Collapsible.Trigger className={cx("group flex h-6 w-full cursor-pointer items-center justify-between rounded-chip px-2 text-meta text-text-muted hover:text-text pointer-coarse:min-h-11", ring)}>
        {group.label}
        <ChevronDown {...iconProps} className="transition-transform duration-(--motion-duration-color) ease-out-strong group-[:not([data-panel-open])]:-rotate-90" />
      </Collapsible.Trigger>
      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-(--motion-duration-popup) ease-out-strong data-[ending-style]:h-0 data-[starting-style]:h-0">
        <List items={group.items} rail={false} />
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

/**
 * The navigation of an app: the product at the top, groups of destinations on a 34px pitch, settings and help at the
 * bottom, the signed-in person last. It fills the width of the column it sits in; AppShell sets that width.
 */
export function Sidebar({ head, groups, utilities, foot, rail = false, label = "Main", className }: SidebarProps) {
  return (
    <div data-kit="Sidebar" className={cx("flex h-full min-h-0 w-full flex-col gap-4 py-3", className)}>
      <div className={cx("flex flex-none items-center px-3", rail && "justify-center px-1")}>{head}</div>
      <nav aria-label={label} className={cx("flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto", rail ? "px-1" : "px-2")}>
        {groups.map((group, i) => (
          <div key={group.label ?? i} className="flex flex-col gap-2">
            {rail && i > 0 ? <hr className="mx-auto w-5 border-t border-border" /> : null}
            <Group group={group} rail={rail} />
          </div>
        ))}
        {utilities?.length ? (
          <div className="mt-auto flex flex-col gap-2 pt-4">
            <List items={utilities} rail={rail} />
          </div>
        ) : null}
      </nav>
      {foot ? <div className={cx("flex-none px-2", rail && "flex justify-center")}>{foot}</div> : null}
    </div>
  );
}
