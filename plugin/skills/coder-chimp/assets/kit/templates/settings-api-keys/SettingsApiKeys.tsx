"use client";

import { useMemo, useState } from "react";
import { Button } from "../../components/basic/Button";
import { ConfirmDialog } from "../../components/basic/ConfirmDialog";
import { Dialog, DialogClose } from "../../components/basic/Dialog";
import { TextInput } from "../../components/basic/TextInput";
import { TextLink } from "../../components/basic/TextLink";
import { CodeBlock } from "../../components/data/CodeBlock";
import { DataTable, type DataColumn } from "../../components/data/DataTable";
import { DescriptionList } from "../../components/data/DescriptionList";
import { EmptyState } from "../../components/feedback/EmptyState";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { iconProps, Plus } from "../../components/lib/icons";
import { SettingsLayout, SettingsSection, type SettingsArea } from "../settings/SettingsLayout";
import { fill } from "../screen-state";
import type { ApiKey, ApiKeysCopy, ApiKeysState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. API keys in the settings frame: the keys (never their secrets), creating
// one in a dialog that shows its secret once, revoking after a question. Put it inside the AppShell's canvas.

export type SettingsApiKeysProps = {
  copy: ApiKeysCopy;
  state: ApiKeysState;
  areas: SettingsArea[];
  /** Creates a key and resolves with its secret, which the dialog shows once. */
  onCreate?: (name: string) => Promise<string>;
  onRevoke?: (key: ApiKey) => void;
  onRetry?: () => void;
};

export function SettingsApiKeys({ copy, state, areas, onCreate, onRevoke, onRetry }: SettingsApiKeysProps) {
  const data = state.status === "ready" ? state.data : null;
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [secret, setSecret] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [revoking, setRevoking] = useState<ApiKey | null>(null);

  async function create() {
    if (!name.trim() || !onCreate) return;
    setCreating(true);
    try {
      setSecret(await onCreate(name.trim()));
    } finally {
      setCreating(false);
    }
  }
  function close(next: boolean) {
    setOpen(next);
    if (!next) {
      setName("");
      setSecret(null);
    }
  }

  const columns = useMemo<DataColumn<ApiKey>[]>(
    () => [
      { id: "name", header: copy.keys.headers.name, kind: "identity", value: (k) => k.name },
      { id: "hint", header: copy.keys.headers.key, kind: "id", value: (k) => k.hint, sortable: false },
      { id: "created", header: copy.keys.headers.created, kind: "date", value: (k) => k.created },
      { id: "used", header: copy.keys.headers.used, kind: "date", value: (k) => k.lastUsed, cell: (k) => k.lastUsed ?? copy.keys.never },
      {
        id: "revoke",
        header: copy.keys.revoke,
        kind: "action",
        cell: (k) => (
          <Button size="sm" variant="ghost" onClick={() => setRevoking(k)} aria-label={`${copy.keys.revoke} ${k.name}`}>
            {copy.keys.revoke}
          </Button>
        ),
      },
    ],
    [copy.keys],
  );

  const createButton = data ? (
    <Dialog
      open={open}
      onOpenChange={close}
      trigger={
        <Button variant="primary">
          <Plus {...iconProps} />
          {copy.create}
        </Button>
      }
      title={copy.dialog.title}
      description={secret ? undefined : copy.dialog.description}
      footer={
        secret ? (
          <DialogClose>{copy.dialog.done}</DialogClose>
        ) : (
          <>
            <DialogClose>{copy.dialog.cancel}</DialogClose>
            <Button variant="primary" onClick={create} loading={creating}>
              {copy.dialog.create}
            </Button>
          </>
        )
      }
    >
      {secret ? (
        <div className="flex flex-col gap-3">
          <InlineAlert tone="warning">{copy.dialog.shownOnce}</InlineAlert>
          <CodeBlock code={secret} title={copy.dialog.secret} />
        </div>
      ) : (
        <TextInput label={copy.dialog.name} description={copy.dialog.nameHelp} value={name} onChange={(e) => setName(e.target.value)} />
      )}
    </Dialog>
  ) : undefined;

  return (
    <SettingsLayout title={copy.title} description={copy.description} areas={areas} current="api-keys" primary={createButton}>
      {state.status === "error" ? (
        <InlineAlert tone="error" live title={state.message} action={onRetry ? <Button size="sm" onClick={onRetry}>Try again</Button> : undefined}>
          {state.lastGood ?? "Check your connection, then try again."}
        </InlineAlert>
      ) : (
        <>
          <SettingsSection title={copy.keys.title} description={copy.keys.description} wide>
            {data && data.keys.length === 0 ? (
              <EmptyState variant="inline" title={copy.keys.empty.title} description={copy.keys.empty.description} />
            ) : (
              <DataTable label={copy.keys.title} noun="key" rows={data?.keys ?? []} columns={columns} rowId={(k) => k.id} showCount={false} loading={state.status === "loading"} />
            )}
          </SettingsSection>
          <SettingsSection title={copy.docs.title} description={copy.docs.description} footer={<TextLink variant="standalone" href={copy.docs.href}>{copy.docs.link}</TextLink>}>
            <DescriptionList items={[{ label: copy.docs.base, value: data?.baseUrl ?? null, copy: data?.baseUrl, mono: true }]} />
          </SettingsSection>
        </>
      )}
      <ConfirmDialog
        open={revoking !== null}
        onOpenChange={(o) => !o && setRevoking(null)}
        title={fill(copy.revoke.title, { name: revoking?.name ?? "" })}
        description={copy.revoke.description}
        confirmLabel={copy.revoke.confirm}
        onConfirm={() => revoking && onRevoke?.(revoking)}
      />
    </SettingsLayout>
  );
}
