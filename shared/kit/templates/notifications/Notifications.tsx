"use client";

import { useEffect, useState } from "react";
import { Avatar } from "../../components/basic/Avatar";
import { Badge } from "../../components/basic/Badge";
import { Button } from "../../components/basic/Button";
import { Segmented } from "../../components/basic/Segmented";
import { ListRows } from "../../components/data/ListRows";
import { EmptyState } from "../../components/feedback/EmptyState";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { Bell, iconProps } from "../../components/lib/icons";
import { Container } from "../../components/structure/Layout";
import { PageHeader } from "../../components/structure/PageHeader";
import type { NotificationItem, NotificationsInboxCopy, NotificationsInboxState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. A notifications inbox in the AppShell's canvas: filters with counts,
// the items grouped by day, unread ones marked and each one clearable, and "Mark all as read".

export type NotificationsProps = {
  copy: NotificationsInboxCopy;
  state: NotificationsInboxState;
  onRead?: (ids: string[]) => void;
  onRetry?: () => void;
};

const panel = "flex min-w-0 flex-col gap-1 rounded-panel border border-border bg-surface p-(--card-pad)";

export function Notifications({ copy, state, onRead, onRetry }: NotificationsProps) {
  const data = state.status === "ready" ? state.data : null;
  const [items, setItems] = useState<NotificationItem[]>(data?.items ?? []);
  const [filter, setFilter] = useState("all");
  useEffect(() => setItems(data?.items ?? []), [data?.items]);
  const read = (ids: string[]) => {
    setItems((all) => all.map((n) => (ids.includes(n.id) ? { ...n, unread: false } : n)));
    onRead?.(ids);
  };
  const unread = items.filter((n) => n.unread);
  const shown = items.filter((n) => (filter === "unread" ? n.unread : filter === "mentions" ? n.mention : true));
  const days = [...new Set(shown.map((n) => n.day))];

  return (
    <Container size="page" className="py-8">
      <div className="flex flex-col gap-(--section-gap)">
        <PageHeader
          title={copy.title}
          description={copy.description}
          secondary={unread.length ? <Button onClick={() => read(unread.map((n) => n.id))}>{copy.markAll}</Button> : undefined}
        />
        <Segmented
          label={copy.title}
          className="self-start"
          value={filter}
          onValueChange={setFilter}
          options={[
            { value: "all", label: copy.filters.all },
            { value: "unread", label: data ? `${copy.filters.unread} ${unread.length}` : copy.filters.unread },
            { value: "mentions", label: copy.filters.mentions },
          ]}
        />
        {state.status === "error" ? (
          <InlineAlert tone="error" live title={state.message} action={onRetry ? <Button size="sm" onClick={onRetry}>Try again</Button> : undefined}>
            {state.lastGood ?? "Check your connection, then try again."}
          </InlineAlert>
        ) : state.status === "loading" ? (
          <section aria-label={copy.title} className={panel}>
            <ListRows label={copy.title} rows={[]} loading lines={2} max={5} />
          </section>
        ) : items.length === 0 ? (
          <section aria-label={copy.title} className={panel}>
            <EmptyState variant="inline" title={copy.empty.title} description={copy.empty.description} />
          </section>
        ) : shown.length === 0 ? (
          <section aria-label={copy.title} className={panel}>
            <EmptyState variant="inline" title={copy.noneUnread.replace(/\.$/, "")} />
          </section>
        ) : (
          days.map((day) => (
            <section key={day} aria-label={day} className={panel}>
              <h2 className="m-0 pb-1 text-meta font-normal text-text-muted">{day}</h2>
              <ListRows
                label={day}
                rows={shown
                  .filter((n) => n.day === day)
                  .map((n) => ({
                    id: n.id,
                    leading: n.actor ? <Avatar name={n.actor} size="sm" /> : <Bell {...iconProps} />,
                    title: (
                      <span className={n.unread ? "text-text" : "font-normal text-text-muted"}>
                        {n.actor ? `${n.actor} ` : ""}
                        {n.action} {n.object.label}
                      </span>
                    ),
                    meta: n.detail,
                    value: <span className="text-text-muted">{n.time}</span>,
                    href: n.object.href,
                    status: n.unread ? <Badge tone="accent">{copy.unread}</Badge> : undefined,
                    action: n.unread ? <Button size="sm" variant="ghost" onClick={() => read([n.id])}>{copy.markRead}</Button> : undefined,
                  }))}
              />
            </section>
          ))
        )}
      </div>
    </Container>
  );
}
