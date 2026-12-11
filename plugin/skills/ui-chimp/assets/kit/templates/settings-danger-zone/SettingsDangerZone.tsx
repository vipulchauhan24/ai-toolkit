"use client";

import { useState } from "react";
import { Button } from "../../components/basic/Button";
import { ConfirmDialog } from "../../components/basic/ConfirmDialog";
import { Select } from "../../components/basic/Select";
import { Skeleton } from "../../components/basic/Skeleton";
import { DescriptionList } from "../../components/data/DescriptionList";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { SettingsLayout, SettingsSection, type SettingsArea } from "../settings/SettingsLayout";
import { fill } from "../screen-state";
import type { DangerCopy, DangerState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. The danger zone in the settings frame: export, transfer ownership, delete.
// Each section says what follows; each destructive action is an outlined button in the negative colour and asks first,
// naming the workspace. Put it inside the AppShell's canvas.

export type SettingsDangerZoneProps = {
  copy: DangerCopy;
  state: DangerState;
  areas: SettingsArea[];
  onExport?: () => void;
  onTransfer?: (memberId: string) => void;
  onDelete?: () => void;
  onRetry?: () => void;
};

export function SettingsDangerZone({ copy, state, areas, onExport, onTransfer, onDelete, onRetry }: SettingsDangerZoneProps) {
  const data = state.status === "ready" ? state.data : null;
  const [owner, setOwner] = useState<string | null>(null);
  const ownerName = data?.members.find((m) => m.value === owner)?.label;
  const nobody = data !== null && data.members.length === 0;

  return (
    <SettingsLayout title={copy.title} description={copy.description} areas={areas} current="danger-zone">
      {state.status === "error" ? (
        <InlineAlert tone="error" live title={state.message} action={onRetry ? <Button size="sm" onClick={onRetry}>Try again</Button> : undefined}>
          {state.lastGood ?? "Check your connection, then try again."}
        </InlineAlert>
      ) : (
        <>
          <SettingsSection title={copy.export.title} description={copy.export.description} footer={<Button onClick={onExport} disabled={!data}>{copy.export.action}</Button>}>
            {data ? <DescriptionList items={[{ label: copy.export.last, value: data.lastExport ?? copy.export.never }]} /> : <Skeleton shape="row" />}
          </SettingsSection>

          <SettingsSection
            title={copy.transfer.title}
            description={copy.transfer.description}
            footer={
              data && !nobody ? (
                <ConfirmDialog
                  trigger={
                    <Button variant="danger" disabled={!owner}>
                      {copy.transfer.action}
                    </Button>
                  }
                  title={fill(copy.transfer.confirm.title, { workspace: data.workspace, member: ownerName ?? "" })}
                  description={copy.transfer.confirm.description}
                  confirmLabel={copy.transfer.confirm.action}
                  onConfirm={() => owner && onTransfer?.(owner)}
                />
              ) : undefined
            }
          >
            {!data ? (
              <Skeleton shape="row" />
            ) : nobody ? (
              <p className="m-0 text-body text-text-muted">{copy.transfer.needsMember}</p>
            ) : (
              <Select label={copy.transfer.label} placeholder={copy.transfer.placeholder} options={data.members} value={owner} onValueChange={setOwner} />
            )}
          </SettingsSection>

          <SettingsSection
            danger
            title={copy.remove.title}
            description={copy.remove.description}
            footer={
              data ? (
                <ConfirmDialog
                  trigger={<Button variant="danger">{copy.remove.action}</Button>}
                  title={fill(copy.remove.confirm.title, { workspace: data.workspace })}
                  description={copy.remove.confirm.description}
                  confirmLabel={copy.remove.confirm.action}
                  onConfirm={onDelete}
                />
              ) : undefined
            }
          >
            {data ? <DescriptionList items={[{ label: copy.remove.workspace, value: data.workspace }]} /> : <Skeleton shape="row" />}
          </SettingsSection>
        </>
      )}
    </SettingsLayout>
  );
}
