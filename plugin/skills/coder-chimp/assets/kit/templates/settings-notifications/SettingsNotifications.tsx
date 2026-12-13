"use client";

import { useEffect, useState } from "react";
import { Button } from "../../components/basic/Button";
import { Skeleton } from "../../components/basic/Skeleton";
import { Switch } from "../../components/basic/Switch";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { Check, iconProps } from "../../components/lib/icons";
import { SettingsLayout, SettingsSection, type SettingsArea } from "../settings/SettingsLayout";
import type { NotificationsCopy, NotificationsState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. Notifications in the settings frame: one section per channel, one switch
// per event. Each switch saves itself and the section says "Saved"; there is no Save button. Put it inside the AppShell.

export type SettingsNotificationsProps = {
  copy: NotificationsCopy;
  state: NotificationsState;
  areas: SettingsArea[];
  /** Saves one switch. Reject to put it back. */
  onChange?: (channel: string, event: string, on: boolean) => void | Promise<void>;
  onRetry?: () => void;
};

export function SettingsNotifications({ copy, state, areas, onChange, onRetry }: SettingsNotificationsProps) {
  const data = state.status === "ready" ? state.data : null;
  const [prefs, setPrefs] = useState(data?.prefs ?? {});
  const [saved, setSaved] = useState<string | null>(null);
  useEffect(() => setPrefs(data?.prefs ?? {}), [data?.prefs]);

  async function flip(channel: string, event: string, on: boolean) {
    const before = prefs;
    setPrefs((p) => ({ ...p, [channel]: { ...p[channel], [event]: on } }));
    setSaved(null);
    try {
      await onChange?.(channel, event, on);
      setSaved(channel);
    } catch {
      setPrefs(before);
    }
  }

  return (
    <SettingsLayout title={copy.title} description={copy.description} areas={areas} current="notifications">
      {state.status === "error" ? (
        <InlineAlert tone="error" live title={state.message} action={onRetry ? <Button size="sm" onClick={onRetry}>Try again</Button> : undefined}>
          {state.lastGood ?? "Check your connection, then try again."}
        </InlineAlert>
      ) : (
        copy.channels.map((channel) => {
          const on = prefs[channel.id] ?? {};
          const none = data !== null && copy.events.every((e) => !on[e.id]);
          return (
            <SettingsSection
              key={channel.id}
              title={channel.title}
              description={
                <>
                  {channel.description}
                  {channel.id === "email" && data ? <span className="block font-medium text-text">{data.email}</span> : null}
                </>
              }
              footer={
                <span role="status" className="flex min-h-5 items-center gap-1 text-meta text-text-muted">
                  {saved === channel.id ? (
                    <>
                      <Check {...iconProps} size={14} />
                      {copy.saved}
                    </>
                  ) : none ? (
                    copy.allOff
                  ) : null}
                </span>
              }
            >
              {data
                ? copy.events.map((event) => (
                    <Switch key={event.id} label={event.label} description={event.description} checked={Boolean(on[event.id])} onCheckedChange={(v) => flip(channel.id, event.id, v)} />
                  ))
                : copy.events.map((event) => <Skeleton key={event.id} shape="row" />)}
            </SettingsSection>
          );
        })
      )}
    </SettingsLayout>
  );
}
