import type { ReactNode } from "react";
import { Avatar } from "../basic/Avatar";
import { Skeleton } from "../basic/Skeleton";
import { TextLink } from "../basic/TextLink";
import { cx } from "../lib/cx";

// Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.

export type Activity = {
  /** A stable key. */
  id: string;
  /** Who did it. Leave it out for what the product did itself, and give an `icon` instead. */
  actor?: { name: string; src?: string };
  /** For a system event: a 16px icon in place of the avatar. */
  icon?: ReactNode;
  /** What happened, after the name, in grey: "paid", "commented on", "changed the due date of". */
  action: string;
  /** What it happened to, in ink, a link when it has a page: "INV-4821". */
  object?: { label: string; href?: string };
  /** When, as shown: "4:09 PM", "2 h ago". Put the full date and time in `datetime`. */
  time: string;
  /** The machine-readable time, for the <time> element: "2026-12-11T16:09". */
  datetime?: string;
  /** The day it belongs to: "Today", "Yesterday", "Mon 8 Dec". Items are grouped under it, in the order given. */
  day: string;
  /** A comment or the before and after of a change, in a quiet box under the line. */
  detail?: ReactNode;
};

export type ActivityFeedProps = {
  /** What the feed is, for a screen reader: "Activity on INV-4821". */
  label: string;
  items: Activity[];
  /** At most this many show; then "View all". */
  max?: number;
  viewAll?: { href: string };
  loading?: boolean;
  /** One sentence when there is nothing: "No activity on this invoice yet." */
  empty?: ReactNode;
  /** Layout only. */
  className?: string;
};

/** Who did what, when: one line per event, grouped by day, newest first, with an avatar for a person and an icon for the product. */
export function ActivityFeed({ label, items, max, viewAll, loading = false, empty, className }: ActivityFeedProps) {
  const shown = max === undefined ? items : items.slice(0, max);
  const days: { day: string; items: Activity[] }[] = [];
  for (const item of shown) {
    const last = days[days.length - 1];
    if (last && last.day === item.day) last.items.push(item);
    else days.push({ day: item.day, items: [item] });
  }
  return (
    <section data-kit="ActivityFeed" aria-label={label} aria-busy={loading || undefined} className={cx("flex min-w-0 flex-col gap-4", className)}>
      {loading ? (
        <ul className="m-0 flex list-none flex-col gap-4 p-0">
          {Array.from({ length: Math.min(max ?? 4, 6) }, (_, i) => (
            // a skeleton row as tall as a real one: the sentence, then the time or a short detail
            <li key={i} className="flex items-start gap-3 py-2">
              <Skeleton shape="circle" width="auto" />
              <span className="flex flex-1 flex-col gap-2">
                <Skeleton width="half" />
                <Skeleton width="third" />
              </span>
            </li>
          ))}
        </ul>
      ) : shown.length === 0 ? (
        <p className="m-0 py-4 text-body text-text-muted">{empty ?? "No activity yet."}</p>
      ) : (
        days.map((group) => (
          <div key={group.day} className="flex flex-col gap-1">
            <h3 className="m-0 text-meta font-normal text-text-muted">{group.day}</h3>
            <ol className="m-0 flex list-none flex-col p-0">
              {group.items.map((item) => (
                <li key={item.id} className="flex gap-3 py-2">
                  <span className="flex size-6 flex-none items-center justify-center text-text-muted">
                    {item.actor ? <Avatar name={item.actor.name} src={item.actor.src} size="sm" /> : item.icon}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3">
                      <p className="m-0 min-w-0 text-body">
                        {item.actor ? <span className="font-medium text-text">{item.actor.name} </span> : null}
                        <span className="text-text-muted">{item.action}</span>
                        {item.object ? (
                          <>
                            {" "}
                            {item.object.href ? (
                              <a href={item.object.href} className="rounded-chip font-medium text-text no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                                {item.object.label}
                              </a>
                            ) : (
                              <span className="font-medium text-text">{item.object.label}</span>
                            )}
                          </>
                        ) : null}
                      </p>
                      <time dateTime={item.datetime} className="flex-none text-meta tabular-nums text-text-muted">
                        {item.time}
                      </time>
                    </div>
                    {item.detail ? <div className="rounded-control bg-surface-raised px-3 py-2 text-body text-text">{item.detail}</div> : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ))
      )}
      {viewAll && !loading && items.length > shown.length ? (
        <TextLink variant="standalone" href={viewAll.href} className="self-start">
          View all activity
        </TextLink>
      ) : null}
    </section>
  );
}
