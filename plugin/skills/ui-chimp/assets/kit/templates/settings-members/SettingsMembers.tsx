"use client";

import { useState, type ReactNode } from "react";
import { Button } from "../../components/basic/Button";
import { ConfirmDialog } from "../../components/basic/ConfirmDialog";
import { Dialog, DialogClose } from "../../components/basic/Dialog";
import { Select } from "../../components/basic/Select";
import { Skeleton } from "../../components/basic/Skeleton";
import { TextArea } from "../../components/basic/TextArea";
import { DescriptionList } from "../../components/data/DescriptionList";
import { MembersList, type Member } from "../../components/data/MembersList";
import { UsageMeter } from "../../components/data/UsageMeter";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { iconProps, UserPlus } from "../../components/lib/icons";
import { SettingsLayout, SettingsSection, type SettingsArea } from "../settings/SettingsLayout";
import { fill } from "../screen-state";
import type { MembersCopy, MembersState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. Members settings in the settings frame: seats, people, roles; inviting
// in a dialog and removing after a question. Put it inside the AppShell's canvas.

export type SettingsMembersProps = {
  copy: MembersCopy;
  state: MembersState;
  areas: SettingsArea[];
  /** The signed-in person may change roles, invite and remove. */
  canManage?: boolean;
  onInvite?: (emails: string[], role: string) => void | Promise<void>;
  onRoleChange?: (id: string, role: string) => void;
  onRemove?: (member: Member) => void;
  onResend?: (member: Member) => void;
  /** Where more seats are bought: a standalone link, shown near the limit. */
  seatsAction?: ReactNode;
  onRetry?: () => void;
};

export function SettingsMembers({ copy, state, areas, canManage = true, onInvite, onRoleChange, onRemove, onResend, seatsAction, onRetry }: SettingsMembersProps) {
  const data = state.status === "ready" ? state.data : null;
  const loading = state.status === "loading";
  const [inviting, setInviting] = useState(false);
  const [emails, setEmails] = useState("");
  const [role, setRole] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Member | null>(null);

  async function send() {
    const list = emails.split(/[\s,;]+/).map((e) => e.trim()).filter(Boolean);
    if (!list.length) return;
    await onInvite?.(list, role ?? data?.defaultRole ?? "");
    setEmails("");
    setInviting(false);
  }

  const invite = canManage && data ? (
    <Dialog
      open={inviting}
      onOpenChange={setInviting}
      trigger={
        <Button variant="primary">
          <UserPlus {...iconProps} />
          {copy.invite}
        </Button>
      }
      title={copy.dialog.title}
      description={copy.dialog.description}
      footer={
        <>
          <DialogClose>{copy.dialog.cancel}</DialogClose>
          <Button variant="primary" onClick={send}>
            {copy.dialog.send}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <TextArea label={copy.dialog.emails} description={copy.dialog.emailsHelp} rows={3} value={emails} onChange={(e) => setEmails(e.target.value)} />
        <Select label={copy.dialog.role} options={data.roles.filter((r) => r.value !== "owner")} value={role ?? data.defaultRole} onValueChange={setRole} />
      </div>
    </Dialog>
  ) : undefined;

  const alone = data !== null && data.members.length <= 1;
  return (
    <SettingsLayout title={copy.title} description={data?.seats.limit ? `${data.seats.used} of ${data.seats.limit} seats used` : undefined} areas={areas} current="members" primary={invite}>
      {state.status === "error" ? (
        <InlineAlert tone="error" live title={state.message} action={onRetry ? <Button size="sm" onClick={onRetry}>Try again</Button> : undefined}>
          {state.lastGood ?? "Check your connection, then try again."}
        </InlineAlert>
      ) : (
        <>
          <SettingsSection title={copy.seats.title} description={copy.seats.description}>
            {data ? <UsageMeter frame="plain" label={copy.seats.label} used={data.seats.used} limit={data.seats.limit} action={seatsAction} /> : <Skeleton shape="row" />}
          </SettingsSection>
          <SettingsSection title={copy.members.title} description={copy.members.description}>
            <MembersList
              label={copy.members.title}
              members={data?.members ?? []}
              roles={data?.roles ?? []}
              loading={loading}
              canManage={canManage}
              onRoleChange={onRoleChange}
              onRemove={(m) => setRemoving(m)}
              onResend={onResend}
            />
            {alone ? <p className="m-0 text-body text-text-muted">{copy.members.alone}</p> : null}
          </SettingsSection>
          <SettingsSection title={copy.roles.title} description={copy.roles.description}>
            {data ? <DescriptionList items={data.roles.map((r) => ({ label: r.label, value: r.description }))} /> : <Skeleton shape="block" />}
          </SettingsSection>
        </>
      )}
      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={fill(copy.remove.title, { name: removing ? (removing.invited ? removing.email : removing.name) : "" })}
        description={copy.remove.description}
        confirmLabel={copy.remove.confirm}
        onConfirm={() => removing && onRemove?.(removing)}
      />
    </SettingsLayout>
  );
}
