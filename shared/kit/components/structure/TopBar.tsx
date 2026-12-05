import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { Bell, iconProps, Search } from "../lib/icons";
import { ring } from "../lib/styles";
import { Button } from "../basic/Button";
import { Kbd } from "../basic/Kbd";

// Written for React 19 and Tailwind CSS 4.3. No client code of its own: it works in a server component.

export type TopBarProps = {
  /** The left end: the page or object name, or Breadcrumbs. The top bar holds something real or it is left out. */
  start?: ReactNode;
  /** The middle: a TopBarSearch. */
  search?: ReactNode;
  /** The right end: a NotificationsButton, an action, an AccountMenu. */
  end?: ReactNode;
  /** 64px with a rule under it, for the ruled shell. The default is 48px with no rule. */
  tall?: boolean;
  /** Layout only. */
  className?: string;
};

/** The bar across the top of the canvas: 48px on the chrome, or 64px with a rule. It folds away on a phone. */
export function TopBar({ start, search, end, tall = false, className }: TopBarProps) {
  return (
    <header data-kit="TopBar" className={cx("flex w-full flex-none items-center gap-4 px-4", tall ? "h-16" : "h-12", className)}>
      <div className="flex min-w-0 flex-1 basis-0 items-center gap-3">{start}</div>
      {search ? <div className="flex flex-none items-center justify-center tablet:min-w-0 tablet:max-w-136 tablet:flex-1 tablet:basis-0">{search}</div> : null}
      <div className="flex min-w-fit flex-1 basis-0 items-center justify-end gap-2">{end}</div>
    </header>
  );
}

export type TopBarSearchProps = {
  /** Opens the command palette, or the search screen. */
  onOpen: () => void;
  placeholder?: string;
  /** Shown at the right on a keyboard device, and gone on a touch screen: ["Ctrl", "K"]. */
  shortcut?: string[];
  /** Layout only. */
  className?: string;
};

/** A search field that is a button: it opens the command palette, so there is one place to search from. On a phone it is the icon alone. */
export function TopBarSearch({ onOpen, placeholder = "Search", shortcut, className }: TopBarSearchProps) {
  return (
    <button
      type="button"
      data-kit="TopBarSearch"
      onClick={onOpen}
      aria-label={placeholder}
      className={cx(
        "flex h-(--control-h-md) w-(--control-h-md) flex-none cursor-pointer items-center justify-center gap-2 rounded-field border border-border-control bg-surface text-left text-body text-text-muted transition-colors duration-(--motion-duration-color) ease-hover hover:border-text-faint pointer-coarse:size-11 tablet:w-full tablet:min-w-0 tablet:flex-1 tablet:justify-start tablet:px-3 tablet:pointer-coarse:min-h-11",
        ring,
        className,
      )}
    >
      <Search {...iconProps} className="flex-none" />
      <span className="min-w-0 flex-1 truncate max-tablet:hidden">{placeholder}</span>
      {shortcut ? <Kbd keys={shortcut} className="max-tablet:hidden pointer-coarse:hidden" /> : null}
    </button>
  );
}

export type NotificationsButtonProps = {
  /** Unread notifications. Zero shows no mark. */
  count?: number;
  onClick: () => void;
  /** Layout only. */
  className?: string;
};

/** The bell. The count is in its name for screen readers, and drawn as a small mark for everyone else. */
export function NotificationsButton({ count = 0, onClick, className }: NotificationsButtonProps) {
  return (
    <Button data-kit="NotificationsButton" iconOnly variant="ghost" aria-label={count ? `Notifications, ${count} unread` : "Notifications"} onClick={onClick} className={cx("relative", className)}>
      <Bell {...iconProps} />
      {count ? (
        <span aria-hidden="true" className="absolute right-0.5 top-0.5 flex min-w-4 items-center justify-center rounded-full bg-accent px-1 text-micro font-semibold tabular-nums text-accent-text">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </Button>
  );
}
