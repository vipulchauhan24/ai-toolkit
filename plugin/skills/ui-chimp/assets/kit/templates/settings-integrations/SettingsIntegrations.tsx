"use client";

import { useState } from "react";
import { Button } from "../../components/basic/Button";
import { ConfirmDialog } from "../../components/basic/ConfirmDialog";
import { Skeleton } from "../../components/basic/Skeleton";
import { IntegrationRow } from "../../components/data/IntegrationRow";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { SettingsLayout, SettingsSection, type SettingsArea } from "../settings/SettingsLayout";
import { fill } from "../screen-state";
import type { Integration, IntegrationsCopy, IntegrationsState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. Integrations in the settings frame: what is connected (and what needs
// attention), then what can be. Disconnecting asks first. Put it inside the AppShell's canvas.

export type SettingsIntegrationsProps = {
  copy: IntegrationsCopy;
  state: IntegrationsState;
  areas: SettingsArea[];
  onConnect?: (integration: Integration) => void;
  onConfigure?: (integration: Integration) => void;
  onDisconnect?: (integration: Integration) => void;
  onRetry?: () => void;
};

const rows = "flex flex-col divide-y divide-border-subtle";

export function SettingsIntegrations({ copy, state, areas, onConnect, onConfigure, onDisconnect, onRetry }: SettingsIntegrationsProps) {
  const data = state.status === "ready" ? state.data : null;
  const [leaving, setLeaving] = useState<Integration | null>(null);
  const connected = (data?.integrations ?? []).filter((i) => i.status === "connected" || i.status === "error");
  const available = (data?.integrations ?? []).filter((i) => i.status === "available" || i.status === "connecting");
  const row = (i: Integration) => (
    <IntegrationRow
      key={i.id}
      name={i.name}
      description={i.description}
      mark={i.mark}
      status={i.status}
      detail={i.detail}
      onConnect={() => onConnect?.(i)}
      onConfigure={onConfigure ? () => onConfigure(i) : undefined}
      onDisconnect={() => setLeaving(i)}
    />
  );
  const skeleton = <div className="flex flex-col gap-4">{[0, 1, 2].map((k) => <Skeleton key={k} shape="row" />)}</div>;

  return (
    <SettingsLayout title={copy.title} description={copy.description} areas={areas} current="integrations">
      {state.status === "error" ? (
        <InlineAlert tone="error" live title={state.message} action={onRetry ? <Button size="sm" onClick={onRetry}>Try again</Button> : undefined}>
          {state.lastGood ?? "Check your connection, then try again."}
        </InlineAlert>
      ) : (
        <>
          <SettingsSection title={copy.connected.title} description={copy.connected.description}>
            {!data ? skeleton : connected.length ? <div className={rows}>{connected.map(row)}</div> : <p className="m-0 text-body text-text-muted">{copy.connected.none}</p>}
          </SettingsSection>
          <SettingsSection title={copy.available.title} description={copy.available.description}>
            {!data ? skeleton : <div className={rows}>{available.map(row)}</div>}
          </SettingsSection>
        </>
      )}
      <ConfirmDialog
        open={leaving !== null}
        onOpenChange={(o) => !o && setLeaving(null)}
        title={fill(copy.disconnect.title, { name: leaving?.name ?? "" })}
        description={copy.disconnect.description}
        confirmLabel={fill(copy.disconnect.confirm, { name: leaving?.name ?? "" })}
        onConfirm={() => leaving && onDisconnect?.(leaving)}
      />
    </SettingsLayout>
  );
}
