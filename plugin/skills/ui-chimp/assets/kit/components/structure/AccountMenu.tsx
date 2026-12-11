"use client";

import { useTheme } from "../foundations/use-theme";
import type { ThemePreference } from "../foundations/theme-script";
import { cx } from "../lib/cx";
import { ChevronsUpDown, iconProps, LogOut } from "../lib/icons";
import { ring } from "../lib/styles";
import type { MenuEntry } from "../lib/menu-items";
import { Avatar } from "../basic/Avatar";
import { Menu } from "../basic/Menu";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type AccountMenuProps = {
  name: string;
  email?: string;
  /** The picture. Without one the avatar shows initials. */
  src?: string;
  /** What goes between the person and the theme: Profile, Settings, Help. */
  items?: MenuEntry[];
  onSignOut: () => void;
  signOutLabel?: string;
  /** Adds the System, Light and Dark choice. On by default; it is remembered in this browser. */
  theme?: boolean;
  /** `avatar` is the picture alone, for the top bar. `row` adds the name, for the foot of the sidebar. */
  variant?: "avatar" | "row";
  /** The picture alone, for an icon rail. */
  rail?: boolean;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  /** Opens the menu at first render. For showing it; people open it themselves. */
  defaultOpen?: boolean;
  /** Layout only. */
  className?: string;
};

const themes = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

/** The signed-in person: who they are, their own pages, the theme and sign out. A menu from their avatar. */
export function AccountMenu({ name, email, src, items, onSignOut, signOutLabel = "Sign out", theme = true, variant = "avatar", rail = false, side, align, defaultOpen, className }: AccountMenuProps) {
  const { preference, choose } = useTheme();
  const entries: MenuEntry[] = [
    { type: "heading", label: name, detail: email },
    { type: "separator" },
    ...(items?.length ? [...items, { type: "separator" } as MenuEntry] : []),
    ...(theme ? ([{ type: "radio-group", label: "Theme", value: preference ?? "system", onValueChange: (v: string) => choose(v as ThemePreference), items: themes }, { type: "separator" }] as MenuEntry[]) : []),
    { label: signOutLabel, icon: <LogOut {...iconProps} />, onSelect: onSignOut },
  ];
  const row = variant === "row" && !rail;
  return (
    <Menu
      side={side ?? (row ? "top" : "bottom")}
      align={align ?? (row ? "start" : "end")}
      defaultOpen={defaultOpen}
      entries={entries}
      trigger={
        <button
          type="button"
          data-kit="AccountMenu"
          aria-label={`Account: ${name}`}
          className={cx(
            "flex cursor-pointer items-center gap-2 rounded-control text-left text-body text-text transition-colors duration-(--motion-duration-color) ease-hover hover:bg-surface-raised pointer-coarse:min-h-11",
            row ? "w-full p-2" : "size-(--control-h-md) flex-none justify-center rounded-full pointer-coarse:size-11",
            ring,
            className,
          )}
        >
          <Avatar name={name} src={src} size={row ? "md" : "sm"} />
          {row ? (
            <>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{name}</span>
                {email ? <span className="truncate text-meta text-text-muted">{email}</span> : null}
              </span>
              <ChevronsUpDown {...iconProps} className="flex-none text-text-muted" />
            </>
          ) : null}
        </button>
      }
    />
  );
}
