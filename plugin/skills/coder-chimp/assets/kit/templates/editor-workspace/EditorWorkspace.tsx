"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Badge } from "../../components/basic/Badge";
import { Button } from "../../components/basic/Button";
import { Menu } from "../../components/basic/Menu";
import { NumberField } from "../../components/basic/NumberField";
import { Select } from "../../components/basic/Select";
import { Skeleton } from "../../components/basic/Skeleton";
import { Switch } from "../../components/basic/Switch";
import { TextArea } from "../../components/basic/TextArea";
import { TextInput } from "../../components/basic/TextInput";
import { DescriptionList } from "../../components/data/DescriptionList";
import { TreeView } from "../../components/data/TreeView";
import { EmptyState } from "../../components/feedback/EmptyState";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { UnsavedChangesGuard } from "../../components/feedback/UnsavedChangesGuard";
import { Braces, iconProps, Plus } from "../../components/lib/icons";
import { Inspector, InspectorSection } from "../../components/structure/Inspector";
import { PageHeader } from "../../components/structure/PageHeader";
import { PaneHeader } from "../../components/structure/PaneHeader";
import { Panes, type PaneRegion } from "../../components/structure/Panes";
import type { EditorCopy, EditorDocument, EditorState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. The canvas of an editor: put it inside the AppShell; it fills the canvas.
// Layout: the work header (name, status, save); three panes: what to open, the document, its settings. A phone shows
// one pane at a time. Leaving with changes that are not saved asks first.

export type EditorWorkspaceProps = {
  copy: EditorCopy;
  state: EditorState;
  /** Opens another document. */
  onOpen?: (id: string) => void;
  /** Saves the document; resolve when it is saved. */
  onSave?: (doc: EditorDocument) => void | Promise<void>;
  /** The first-run action: "New template". */
  onCreate?: () => void;
  onRetry?: () => void;
  /** The pane a phone shows. */
  active?: PaneRegion;
};

export function EditorWorkspace({ copy, state, onOpen, onSave, onCreate, onRetry, active = "detail" }: EditorWorkspaceProps) {
  const data = state.status === "ready" ? state.data : null;
  const loading = state.status === "loading";
  const [doc, setDoc] = useState<EditorDocument | null>(data?.document ?? null);
  const [saving, setSaving] = useState(false);
  useEffect(() => setDoc(data?.document ?? null), [data?.document]);
  const dirty = doc !== null && data?.document !== undefined && JSON.stringify(doc) !== JSON.stringify(data.document);
  const edit = (patch: Partial<EditorDocument>) => setDoc((d) => (d ? { ...d, ...patch } : d));
  const insert = (token: string) => edit({ body: `${doc?.body ?? ""}${token}` });

  async function save() {
    if (!doc || !onSave) return;
    setSaving(true);
    try {
      await onSave(doc);
    } finally {
      setSaving(false);
    }
  }

  if (state.status === "error") {
    return (
      <div className="flex flex-col gap-(--section-gap) px-(--page-pad) py-8">
        <PageHeader title={copy.title} />
        <InlineAlert tone="error" live title={state.message} action={onRetry ? <Button size="sm" onClick={onRetry}>Try again</Button> : undefined}>
          {state.lastGood ?? "Check your connection, then try again."}
        </InlineAlert>
      </div>
    );
  }

  if (data && data.tree.length === 0) {
    return (
      <div className="flex flex-col gap-(--section-gap) px-(--page-pad) py-8">
        <PageHeader title={copy.title} />
        <div className="rounded-panel border border-border bg-surface">
          <EmptyState
            variant="illustrated"
            drawing="file"
            title={copy.empty.title}
            description={copy.empty.description}
            action={
              <Button variant="primary" onClick={onCreate}>
                <Plus {...iconProps} />
                {copy.create}
              </Button>
            }
          />
        </div>
      </div>
    );
  }

  const list = (
    <div className="flex min-h-0 w-full flex-col">
      <PaneHeader title={copy.panes.list} />
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {loading || !data ? (
          <div className="flex flex-col gap-3 p-2">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} width="three-quarters" />)}</div>
        ) : (
          <TreeView label={copy.panes.list} nodes={data.tree} selected={doc?.id} defaultExpanded={data.expanded} onSelect={(n) => onOpen?.(n.id)} />
        )}
      </div>
    </div>
  );

  const detail = (
    <div className="flex min-h-0 w-full flex-col">
      <PaneHeader
        title={copy.panes.document}
        actions={
          doc ? (
            <Menu
              align="end"
              trigger={
                <Button size="sm" variant="ghost">
                  <Braces {...iconProps} />
                  {copy.fields.insert}
                </Button>
              }
              entries={doc.placeholders.map((p) => ({ label: p.label, onSelect: () => insert(p.token) }))}
            />
          ) : null
        }
      />
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        {loading || !doc ? (
          <>
            <Skeleton shape="row" />
            <Skeleton shape="block" />
          </>
        ) : (
          <>
            <TextInput label={copy.fields.subject} value={doc.subject} onChange={(e) => edit({ subject: e.target.value })} />
            <TextArea label={copy.fields.body} rows={12} value={doc.body} onChange={(e) => edit({ body: e.target.value })} />
          </>
        )}
      </div>
    </div>
  );

  const aside = (
    <Inspector title={copy.panes.settings}>
      {loading || !doc || !data ? (
        <div className="flex flex-col gap-3">{[0, 1, 2].map((i) => <Skeleton key={i} />)}</div>
      ) : (
        <>
          <InspectorSection title={copy.sections.sending}>
            <div className="flex flex-col gap-4">
              <Select label={copy.fields.send} size="md" options={data.sendOptions} value={doc.settings.sendWhen} onValueChange={(v) => v && edit({ settings: { ...doc.settings, sendWhen: v } })} />
              <NumberField label={copy.fields.days} size="md" min={0} max={60} value={doc.settings.days} onValueChange={(v) => edit({ settings: { ...doc.settings, days: v ?? 0 } })} disabled={doc.settings.sendWhen === "on"} />
              <Switch label={copy.fields.attach} checked={doc.settings.attachPdf} onCheckedChange={(on) => edit({ settings: { ...doc.settings, attachPdf: on } })} />
            </div>
          </InspectorSection>
          <InspectorSection title={copy.sections.history}>
            <DescriptionList items={[{ label: copy.history.edited, value: doc.edited }, { label: copy.history.id, value: doc.id, mono: true, copy: doc.id }]} />
          </InspectorSection>
        </>
      )}
    </Inspector>
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-border px-(--page-pad) py-4">
        <PageHeader
          variant="work"
          title={doc?.name ?? copy.title}
          status={doc ? <Badge tone={dirty ? "warning" : doc.status === "live" ? "success" : "neutral"}>{dirty ? copy.status.unsaved : doc.status === "live" ? copy.status.live : copy.status.draft}</Badge> : undefined}
          primary={
            doc ? (
              <Button variant="primary" onClick={save} loading={saving} disabled={!dirty}>
                {copy.save}
              </Button>
            ) : undefined
          }
        />
      </div>
      <div className="min-h-0 flex-1">
        <Panes layout="three" active={active} labels={{ list: copy.panes.list, detail: copy.panes.document, aside: copy.panes.settings }} list={list} detail={detail} aside={aside} />
      </div>
      <UnsavedChangesGuard dirty={dirty} description={copy.leave} />
    </div>
  );
}
