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
import { SettingsGeneral } from "@kit/templates/settings-general/SettingsGeneral";
import { generalCopy, generalSamples } from "@kit/templates/settings-general/sample";
import { SettingsMembers } from "@kit/templates/settings-members/SettingsMembers";
import { membersCopy, membersSamples } from "@kit/templates/settings-members/sample";
import { SettingsBilling } from "@kit/templates/settings-billing/SettingsBilling";
import { billingCopy, billingSamples } from "@kit/templates/settings-billing/sample";
import { SettingsApiKeys } from "@kit/templates/settings-api-keys/SettingsApiKeys";
import { apiKeysCopy, apiKeysSamples } from "@kit/templates/settings-api-keys/sample";
import { SettingsIntegrations } from "@kit/templates/settings-integrations/SettingsIntegrations";
import { integrationsCopy, integrationsSamples } from "@kit/templates/settings-integrations/sample";
import { SettingsNotifications } from "@kit/templates/settings-notifications/SettingsNotifications";
import { notificationsCopy, notificationsSamples } from "@kit/templates/settings-notifications/sample";
import { SettingsDangerZone } from "@kit/templates/settings-danger-zone/SettingsDangerZone";
import { dangerCopy, dangerSamples } from "@kit/templates/settings-danger-zone/sample";
import { SignIn } from "@kit/templates/auth/SignIn";
import { SignUp } from "@kit/templates/auth/SignUp";
import { ResetPassword } from "@kit/templates/auth/ResetPassword";
import { TwoStepCode } from "@kit/templates/auth/TwoStepCode";
import { resetCopy, resetSamples, signInCopy, signInSamples, signUpCopy, signUpSamples, twoStepCopy, twoStepSamples } from "@kit/templates/auth/sample";
import { Onboarding } from "@kit/templates/onboarding/Onboarding";
import { onboardingCopy, onboardingSamples } from "@kit/templates/onboarding/sample";
import { CreateFlow } from "@kit/templates/create-flow/CreateFlow";
import { createCopy, createSamples } from "@kit/templates/create-flow/sample";
import { SearchResults } from "@kit/templates/search/SearchResults";
import { searchCopy, searchSamples } from "@kit/templates/search/sample";
import { Notifications } from "@kit/templates/notifications/Notifications";
import { inboxCopy, inboxSamples } from "@kit/templates/notifications/sample";
import { FirstRun } from "@kit/templates/first-run/FirstRun";
import { firstRunCopy, firstRunSamples } from "@kit/templates/first-run/sample";
import { settingsAreas } from "./areas";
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
  "settings-general": {
    title: "General settings",
    render: (state) => (
      <PreviewShell current="settings" title="Settings">
        <SettingsGeneral copy={generalCopy} state={generalSamples[state]} areas={settingsAreas} onRetry={() => {}} />
      </PreviewShell>
    ),
  },
  "settings-members": {
    title: "Members settings",
    render: (state) => (
      <PreviewShell current="settings" title="Settings">
        <SettingsMembers copy={membersCopy} state={membersSamples[state]} areas={settingsAreas} onRetry={() => {}} />
      </PreviewShell>
    ),
  },
  "settings-billing": {
    title: "Billing settings",
    render: (state) => (
      <PreviewShell current="settings" title="Settings">
        <SettingsBilling copy={billingCopy} state={billingSamples[state]} areas={settingsAreas} onRetry={() => {}} />
      </PreviewShell>
    ),
  },
  "settings-api-keys": {
    title: "API key settings",
    render: (state) => (
      <PreviewShell current="settings" title="Settings">
        <SettingsApiKeys copy={apiKeysCopy} state={apiKeysSamples[state]} areas={settingsAreas} onRetry={() => {}} onCreate={async () => "sk_example_not_a_real_key_00000000000a91"} />
      </PreviewShell>
    ),
  },
  "settings-integrations": {
    title: "Integration settings",
    render: (state) => (
      <PreviewShell current="settings" title="Settings">
        <SettingsIntegrations copy={integrationsCopy} state={integrationsSamples[state]} areas={settingsAreas} onRetry={() => {}} />
      </PreviewShell>
    ),
  },
  "settings-notifications": {
    title: "Notification settings",
    render: (state) => (
      <PreviewShell current="settings" title="Settings">
        <SettingsNotifications copy={notificationsCopy} state={notificationsSamples[state]} areas={settingsAreas} onRetry={() => {}} />
      </PreviewShell>
    ),
  },
  "settings-danger-zone": {
    title: "Danger zone",
    render: (state) => (
      <PreviewShell current="settings" title="Settings">
        <SettingsDangerZone copy={dangerCopy} state={dangerSamples[state]} areas={settingsAreas} onRetry={() => {}} />
      </PreviewShell>
    ),
  },
  "auth-sign-in": { title: "Sign in", render: (state) => <SignIn copy={signInCopy} state={signInSamples[state]} /> },
  "auth-sign-up": { title: "Sign up", render: (state) => <SignUp copy={signUpCopy} state={signUpSamples[state]} /> },
  "auth-reset-password": { title: "Reset password", render: (state) => <ResetPassword copy={resetCopy} state={resetSamples[state]} /> },
  "auth-two-step-code": { title: "Two-step code", render: (state) => <TwoStepCode copy={twoStepCopy} state={twoStepSamples[state]} /> },
  onboarding: {
    title: "Onboarding checklist",
    render: (state) => (
      <PreviewShell current="overview" title="Set up">
        <Onboarding copy={onboardingCopy} state={onboardingSamples[state]} onRetry={() => {}} />
      </PreviewShell>
    ),
  },
  "create-flow": {
    title: "Create flow",
    render: (state) => (
      <PreviewShell current="invoices" title="New invoice">
        <CreateFlow copy={createCopy} state={createSamples[state]} onRetry={() => {}} />
      </PreviewShell>
    ),
  },
  search: {
    title: "Search results",
    render: (state) => (
      <PreviewShell current="search" title="Search">
        <SearchResults copy={searchCopy} state={searchSamples[state]} onRetry={() => {}} />
      </PreviewShell>
    ),
  },
  notifications: {
    title: "Notifications",
    render: (state) => (
      <PreviewShell current="notifications" title="Notifications">
        <Notifications copy={inboxCopy} state={inboxSamples[state]} onRetry={() => {}} />
      </PreviewShell>
    ),
  },
  "first-run": {
    title: "First run",
    render: (state) => (
      <PreviewShell current="overview" title="Overview">
        <FirstRun copy={firstRunCopy} state={firstRunSamples[state]} onRetry={() => {}} />
      </PreviewShell>
    ),
  },
};
