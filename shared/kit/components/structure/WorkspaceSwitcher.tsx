"use client";

import { cx } from "../lib/cx";
import { ChevronsUpDown, iconProps, Plus } from "../lib/icons";
import { ring } from "../lib/styles";
import type { MenuEntry } from "../lib/menu-items";
import { IdentityTile } from "../basic/IdentityTile";
import { Menu } from "../basic/Menu";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type Workspace = { id: string; name: string };

export type WorkspaceSwitcherProps = {
  workspaces: Workspace[];
  /** The id of the workspace the person is in. */
  value: string;
  onValueChange: (id: string) => void;
  /** Adds "Create workspace" under the list. Leave it out when people cannot create one. */
  onCreate?: () => void;
  createLabel?: string;
  /** The mark alone, for an icon rail. */
  rail?: boolean;
  /** Opens the menu at first render. For showing it; people open it themselves. */
  defaultOpen?: boolean;
  /** Layout only. */
  className?: string;
};

/** The workspace, team or account the person is working in, at the head of the sidebar. A menu of the others. */
export function WorkspaceSwitcher({ workspaces, value, onValueChange, onCreate, createLabel = "Create workspace", rail = false, defaultOpen, className }: WorkspaceSwitcherProps) {
  const current = workspaces.find((w) => w.id === value) ?? workspaces[0];
  if (!current) return null;
  const entries: MenuEntry[] = [
    { type: "radio-group", label: "Workspaces", value: current.id, onValueChange, items: workspaces.map((w) => ({ value: w.id, label: w.name })) },
    ...(onCreate ? ([{ type: "separator" }, { label: createLabel, icon: <Plus {...iconProps} />, onSelect: onCreate }] as MenuEntry[]) : []),
  ];
  return (
    <Menu
      side="bottom"
      align="start"
      defaultOpen={defaultOpen}
      entries={entries}
      trigger={
        <button
          type="button"
          data-kit="WorkspaceSwitcher"
          aria-label={`Workspace: ${current.name}. Switch workspace`}
          className={cx(
            "flex h-10 min-w-0 cursor-pointer items-center gap-2 rounded-control text-left text-body font-medium text-text transition-colors duration-(--motion-duration-color) ease-hover hover:bg-surface-raised pointer-coarse:min-h-11",
            rail ? "w-10 flex-none justify-center pointer-coarse:w-11" : "w-full px-2",
            ring,
            className,
          )}
        >
          <IdentityTile name={current.name} size="sm" />
          {rail ? null : (
            <>
              <span className="min-w-0 flex-1 truncate">{current.name}</span>
              <ChevronsUpDown {...iconProps} className="flex-none text-text-muted" />
            </>
          )}
        </button>
      }
    />
  );
}
