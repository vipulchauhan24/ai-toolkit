import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { Ellipsis, iconProps } from "../lib/icons";
import type { MenuEntry } from "../lib/menu-items";
import { Button } from "../basic/Button";
import { CopyButton } from "../basic/CopyButton";
import { Menu } from "../basic/Menu";

// Written for React 19 and Tailwind CSS 4.3. No client code of its own: it works in a server component.

export type PageHeaderProps = {
  /** A noun: "Overview", the object's name. Never a greeting. */
  title: string;
  /** One grey line about the data, never about the interface. */
  description?: ReactNode;
  /** `plain` is a title. `identity` adds the mark, the key facts and a copyable ID. `work` adds the status and the actions. */
  variant?: "plain" | "identity" | "work";
  /** Breadcrumbs above the title. */
  eyebrow?: ReactNode;
  /** identity: the IdentityTile or Avatar before the title. */
  mark?: ReactNode;
  /** identity and work: the key facts under the title, as label and value pairs: Owner, Created, Region. */
  details?: { label: string; value: ReactNode }[];
  /** identity: an ID shown in monospace, cut to eight characters, with a copy button. */
  copyId?: string;
  /** work: a Badge or StatusPill beside the title. */
  status?: ReactNode;
  /** A stamp of when the data is from: "Updated 4:09 PM". */
  freshness?: ReactNode;
  /** The screen's one primary action. Always visible. */
  primary?: ReactNode;
  /** The other actions, as buttons. They show from tablet width up. */
  secondary?: ReactNode;
  /** The same other actions as menu entries. They show in a kebab on a phone, where `secondary` is hidden. */
  more?: MenuEntry[];
  /** 1 for the screen's title. Use 2 when the page already has its h1, as in a preview. */
  level?: 1 | 2;
  /** Layout only. */
  className?: string;
};

/** The title of a screen and what can be done to it. One per screen; 24px, a noun, actions at the right and only real ones. */
export function PageHeader({ title, description, variant = "plain", eyebrow, mark, details, copyId, status, freshness, primary, secondary, more, level = 1, className }: PageHeaderProps) {
  const Heading = level === 1 ? "h1" : "h2";
  const identity = variant === "identity";
  const work = variant === "work";
  return (
    <div data-kit="PageHeader" className={cx("flex min-w-0 flex-col gap-3", className)}>
      {eyebrow}
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 items-start gap-3">
          {identity ? mark : null}
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
              <Heading className="min-w-0 truncate text-title font-semibold text-text">{title}</Heading>
              {work ? status : null}
            </div>
            {description ? <p className="text-body text-text-muted">{description}</p> : null}
          </div>
        </div>
        <div className="flex flex-none flex-wrap items-center justify-end gap-2">
          {freshness ? <span className="text-meta text-text-muted">{freshness}</span> : null}
          {secondary ? <div className="hidden items-center gap-2 tablet:flex">{secondary}</div> : null}
          {more?.length ? (
            <div className="tablet:hidden">
              <Menu
                align="end"
                entries={more}
                trigger={
                  <Button iconOnly variant="ghost" aria-label="More actions">
                    <Ellipsis {...iconProps} />
                  </Button>
                }
              />
            </div>
          ) : null}
          {primary}
        </div>
        {(identity || work) && (details?.length || copyId) ? (
          <dl className="flex w-full flex-wrap items-center gap-x-6 gap-y-1 text-body">
            {details?.map((d) => (
              <div key={d.label} className="flex gap-1.5">
                <dt className="text-text-muted">{d.label}</dt>
                <dd className="text-text">{d.value}</dd>
              </div>
            ))}
            {identity && copyId ? (
              <div className="flex items-center gap-1">
                <dt className="text-text-muted">ID</dt>
                <dd className="flex items-center gap-1 font-mono text-meta text-text">
                  {copyId.length > 8 ? `${copyId.slice(0, 8)}…` : copyId}
                  <CopyButton value={copyId} label="Copy ID" size="sm" />
                </dd>
              </div>
            ) : null}
          </dl>
        ) : null}
      </div>
    </div>
  );
}
