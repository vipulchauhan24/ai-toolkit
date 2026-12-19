"use client";

import { useId, useState, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { iconProps, MenuIcon } from "../lib/icons";
import { Button } from "../basic/Button";
import { Sheet } from "../basic/Sheet";

// Written for React 19 and Tailwind CSS 4.3.
//
// Five shells (kinds.json has the numbers for each):
//   open    the sidebar sits on the page ground, one hairline between it and the canvas
//   framed  a tinted frame (sidebar and top bar) around a white sheet inset from the edges
//   ruled   a top bar across the whole width, divided from the sidebar and canvas by 1px rules
//   rail    an icon rail of 56px instead of a labelled sidebar
//   top     no sidebar: a top bar over a centred column
// Below 1100px the sidebar and the top bar fold into one 48px bar with a menu button, the screen's name and at most
// one action. The menu opens a sheet with the sidebar in it.

export type AppShellVariant = "open" | "framed" | "ruled" | "rail" | "top";

const sidebarWidth = { open: "w-58", framed: "w-58", ruled: "w-58", rail: "w-14", top: "" } as const;

export type AppShellProps = {
  variant?: AppShellVariant;
  /** A Sidebar. Not used by `top`. With `rail`, give the Sidebar `rail` too. */
  sidebar?: ReactNode;
  /** A TopBar. Optional for open, framed and rail; the whole chrome of `top`. */
  topBar?: ReactNode;
  /** What the menu sheet holds on a phone. It defaults to the sidebar; `top` has none, so give it its links here. */
  menu?: ReactNode;
  /** The screen's name, shown in the folded bar. */
  title: string;
  /** At most one action in the folded bar. */
  mobileAction?: ReactNode;
  /** Opens the menu sheet at first render. For showing it; people open it themselves. */
  defaultMenuOpen?: boolean;
  /** Set false when the shell sits inside a page that already has its own <main>, as in a preview. */
  main?: boolean;
  /** The screen. The shell fills the height of its parent, so give it a box (a page uses h-dvh). */
  children: ReactNode;
  /** Layout only. */
  className?: string;
};

/** The frame of an app: navigation, a top bar and the canvas that scrolls. It fills its parent's height. */
export function AppShell({ variant = "open", sidebar, topBar, menu, title, mobileAction, main = true, defaultMenuOpen = false, children, className }: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(defaultMenuOpen);
  const canvasId = useId();
  const Canvas = main ? "main" : "div";
  const framed = variant === "framed";
  const topFirst = variant === "ruled" || variant === "top";
  const side = variant !== "top" && sidebar;
  const menuContent = menu ?? sidebar;
  return (
    <div data-kit="AppShell" className={cx("flex h-full min-h-0 w-full flex-col text-text", framed ? "bg-surface-raised" : "bg-page", className)}>
      <a
        href={`#${canvasId}`}
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-(--layer-toast) focus:rounded-control focus:border focus:border-border focus:bg-surface focus:px-3 focus:py-2 focus:text-body focus:text-text focus:shadow-floating"
      >
        Skip to content
      </a>
      <div className="flex h-12 flex-none items-center gap-2 border-b border-border bg-surface px-2 pointer-coarse:h-13 desktop:hidden">
        {menuContent ? (
          <Sheet
            open={menuOpen}
            onOpenChange={setMenuOpen}
            title="Menu"
            trigger={
              <Button iconOnly variant="ghost" aria-label="Open menu">
                <MenuIcon {...iconProps} />
              </Button>
            }
          >
            <div onClick={(event) => (event.target as HTMLElement).closest("a[href]") && setMenuOpen(false)}>{menuContent}</div>
          </Sheet>
        ) : null}
        <span className="min-w-0 flex-1 truncate text-body font-semibold text-text">{title}</span>
        {mobileAction}
      </div>
      {topFirst && topBar ? <div className={cx("hidden flex-none desktop:block", variant === "ruled" && "border-b border-border")}>{topBar}</div> : null}
      <div className="flex min-h-0 flex-1">
        {side ? <aside className={cx("hidden flex-none flex-col desktop:flex", sidebarWidth[variant], !framed && "border-r border-border-subtle", variant === "ruled" && "border-border")}>{sidebar}</aside> : null}
        <div className="flex min-w-0 flex-1 flex-col">
          {!topFirst && topBar ? <div className="hidden flex-none desktop:block">{topBar}</div> : null}
          <Canvas
            id={canvasId}
            tabIndex={-1}
            {...(main ? {} : { role: "region", "aria-label": title })}
            className={cx("min-h-0 flex-1 overflow-y-auto outline-none", framed && "desktop:mb-2 desktop:mr-2 desktop:rounded-panel desktop:border desktop:border-border desktop:bg-surface")}
          >
            {children}
          </Canvas>
        </div>
      </div>
    </div>
  );
}
