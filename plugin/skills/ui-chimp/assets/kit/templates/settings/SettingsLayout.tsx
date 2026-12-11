"use client";

import type { ReactNode } from "react";
import { Button } from "../../components/basic/Button";
import { cx } from "../../components/lib/cx";
import { Check, iconProps } from "../../components/lib/icons";
import { Container } from "../../components/structure/Layout";
import { PageHeader } from "../../components/structure/PageHeader";

// Written for React 19 and Tailwind CSS 4.3. The frame every settings screen shares: the area's title, a menu of the
// settings areas, and sections that each pair a label column with a panel. Put it inside the AppShell's canvas.

export type SettingsArea = { id: string; label: string; href: string };

export type SettingsLayoutProps = {
  /** The area's name, the page title: "Members". One area, one view. */
  title: string;
  /** One grey line about the area: "8 of 10 seats used". */
  description?: string;
  /** Every settings area, in order; the current one is marked. */
  areas: SettingsArea[];
  current: string;
  /** Names the menu for screen readers: "Settings". */
  menuLabel?: string;
  /** The area's one primary action, in the title row: "Invite members". */
  primary?: ReactNode;
  /** SettingsSections, in order; the destructive one last. */
  children: ReactNode;
};

/** The settings frame: the title row, the areas as a menu at the left (a row that scrolls on a phone), and the sections. */
export function SettingsLayout({ title, description, areas, current, menuLabel = "Settings", primary, children }: SettingsLayoutProps) {
  return (
    <Container size="page" className="py-8">
      <div className="grid min-w-0 grid-cols-1 gap-(--section-gap) desktop:grid-cols-[12rem_minmax(0,1fr)]">
        <nav aria-label={menuLabel} className="min-w-0 desktop:pt-1">
          <ul className="-mx-1 m-0 flex list-none gap-1 overflow-x-auto p-1 desktop:mx-0 desktop:flex-col desktop:overflow-visible desktop:p-0">
            {areas.map((area) => (
              <li key={area.id} className="flex-none">
                <a
                  href={area.href}
                  aria-current={area.id === current ? "page" : undefined}
                  className={cx(
                    "flex h-(--nav-row-h) items-center rounded-control px-3 text-body whitespace-nowrap no-underline transition-colors duration-(--motion-duration-color) ease-hover pointer-coarse:min-h-11",
                    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                    area.id === current ? "bg-surface-active font-medium text-text" : "text-text-muted hover:bg-surface-raised hover:text-text",
                  )}
                >
                  {area.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {/* the area itself is a region, so focus moving from the menu into it reads as the next column */}
        <section aria-label={title} className="flex min-w-0 flex-col gap-(--section-gap)">
          <PageHeader title={title} description={description} primary={primary} />
          <div className="flex min-w-0 flex-col">{children}</div>
        </section>
      </div>
    </Container>
  );
}

export type SettingsSectionProps = {
  /** What the section sets, a noun: "Workspace name". */
  title: string;
  /** What it changes, in one or two grey lines; or a summary of the current values when the panel runs tall. */
  description?: ReactNode;
  /** The fields, rows or list. */
  children: ReactNode;
  /** At the panel's foot, right-aligned: its SaveState, or its one action. */
  footer?: ReactNode;
  /** The destructive section: its title in the error colour. It goes last. */
  danger?: boolean;
  /** The panel only, with no label column: a list that needs the whole width. */
  wide?: boolean;
};

/** One section of a settings view: a label column (title and description) beside a filled panel, split from the next by a rule. */
export function SettingsSection({ title, description, children, footer, danger = false, wide = false }: SettingsSectionProps) {
  return (
    <section
      aria-label={title}
      className={cx("grid min-w-0 grid-cols-1 gap-4 border-t border-border py-8 first:border-t-0 first:pt-0", !wide && "desktop:grid-cols-5 desktop:gap-8")}
    >
      <div className={cx("flex min-w-0 flex-col gap-1", !wide && "desktop:col-span-2 desktop:pt-2")}>
        <h2 className={cx("m-0 text-lead font-medium", danger ? "text-error" : "text-text")}>{title}</h2>
        {description ? <div className="text-body text-text-muted">{description}</div> : null}
      </div>
      <div className={cx("flex min-w-0 flex-col gap-4 rounded-panel bg-surface p-4", !wide && "desktop:col-span-3")}>
        {children}
        {footer ? <div className="flex flex-wrap items-center justify-end gap-3">{footer}</div> : null}
      </div>
    </section>
  );
}

export type SaveStateProps = {
  /** "clean": nothing to save; "dirty": changed; "saving"; "saved": just saved. */
  state: "clean" | "dirty" | "saving" | "saved";
  onSave: () => void;
  /** The button's words: "Save changes". */
  label: string;
  /** The stamp after a save: "Saved". */
  savedLabel: string;
};

/** A panel's one save: the button while there are changes, a quiet "Saved" stamp after. One save model per view. */
export function SaveState({ state, onSave, label, savedLabel }: SaveStateProps) {
  return (
    <>
      <span role="status" className="flex items-center gap-1 text-meta text-text-muted">
        {state === "saved" ? (
          <>
            <Check {...iconProps} size={14} />
            {savedLabel}
          </>
        ) : null}
      </span>
      <Button variant="secondary" onClick={onSave} loading={state === "saving"} disabled={state === "clean" || state === "saved"}>
        {label}
      </Button>
    </>
  );
}
