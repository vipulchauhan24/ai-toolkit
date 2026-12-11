"use client";

import type { ReactNode } from "react";
import { Button } from "@kit/components/basic/Button";
import { iconProps, Plus } from "@kit/components/lib/icons";
import type { SampleState } from "@kit/templates/screen-state";
import { OverviewDashboard } from "@kit/templates/overview-dashboard/OverviewDashboard";
import { overviewCopy, overviewSamples } from "@kit/templates/overview-dashboard/sample";
import { ListTable } from "@kit/templates/list-table/ListTable";
import { listCopy, listSamples } from "@kit/templates/list-table/sample";
import { RecordDetail } from "@kit/templates/record-detail/RecordDetail";
import { recordCopy, recordSamples } from "@kit/templates/record-detail/sample";
import { EditorWorkspace } from "@kit/templates/editor-workspace/EditorWorkspace";
import { editorCopy, editorSamples } from "@kit/templates/editor-workspace/sample";
import { PreviewShell } from "./shell";

// Every template the lab renders, with its sample state chosen by ?state=. The index lists them, so check-kit finds them.

export type PreviewEntry = { title: string; render: (state: SampleState) => ReactNode };

const newInvoice = (
  <Button variant="primary">
    <Plus {...iconProps} />
    New invoice
  </Button>
);

export const previews: Record<string, PreviewEntry> = {
  "overview-dashboard": {
    title: "Overview dashboard",
    render: (state) => (
      <PreviewShell current="overview" title="Overview">
        <OverviewDashboard copy={overviewCopy} state={overviewSamples[state]} primary={newInvoice} onRetry={() => {}} onPeriodChange={() => {}} />
      </PreviewShell>
    ),
  },
  "list-table": {
    title: "List and table",
    render: (state) => (
      <PreviewShell current="invoices" title="Invoices">
        <ListTable
          copy={listCopy}
          state={listSamples[state]}
          primary={newInvoice}
          secondary={<Button>Export</Button>}
          bulkActions={() => (
            <>
              <Button size="sm">Send reminder</Button>
              <Button size="sm" variant="danger">Void</Button>
            </>
          )}
          onRetry={() => {}}
        />
      </PreviewShell>
    ),
  },
  "record-detail": {
    title: "Record detail",
    render: (state) => (
      <PreviewShell current="customers" title="Customer">
        <RecordDetail copy={recordCopy} state={recordSamples[state]} primary={newInvoice} secondary={<Button>Edit customer</Button>} more={[{ label: "Edit customer" }, { type: "separator" }, { label: "Archive customer", tone: "danger" }]} onRetry={() => {}} />
      </PreviewShell>
    ),
  },
  "editor-workspace": {
    title: "Editor workspace",
    render: (state) => (
      <PreviewShell current="templates" title="Email templates">
        <EditorWorkspace copy={editorCopy} state={editorSamples[state]} onRetry={() => {}} onSave={() => {}} onCreate={() => {}} />
      </PreviewShell>
    ),
  },
};
