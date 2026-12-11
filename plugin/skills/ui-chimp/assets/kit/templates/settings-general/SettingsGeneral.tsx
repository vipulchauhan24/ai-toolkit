"use client";

import { useEffect, useState } from "react";
import { Button } from "../../components/basic/Button";
import { Segmented } from "../../components/basic/Segmented";
import { Select } from "../../components/basic/Select";
import { Skeleton } from "../../components/basic/Skeleton";
import { TextInput } from "../../components/basic/TextInput";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { SaveState, SettingsLayout, SettingsSection, type SettingsArea } from "../settings/SettingsLayout";
import type { GeneralCopy, GeneralData, GeneralState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. General settings in the settings frame: three panels, each with its own
// save. Put it inside the AppShell's canvas.

export type SettingsGeneralProps = {
  copy: GeneralCopy;
  state: GeneralState;
  areas: SettingsArea[];
  /** Saves one panel. Resolve when it is saved. */
  onSave?: <K extends "workspace" | "profile" | "preferences">(panel: K, values: GeneralData[K]) => void | Promise<void>;
  onRetry?: () => void;
};

type Status = "clean" | "dirty" | "saving" | "saved";

/** One panel's values, its saved values, and its save state. */
function usePanel<T>(saved: T | undefined, save: (values: T) => void | Promise<void>) {
  const [values, setValues] = useState<T | undefined>(saved);
  const [status, setStatus] = useState<Status>("clean");
  useEffect(() => {
    setValues(saved);
    setStatus("clean");
  }, [saved]);
  const edit = (patch: Partial<T>) => {
    setValues((v) => (v ? { ...v, ...patch } : v));
    setStatus("dirty");
  };
  const commit = async () => {
    if (!values) return;
    setStatus("saving");
    try {
      await save(values);
      setStatus("saved");
    } catch {
      setStatus("dirty");
    }
  };
  return { values, status, edit, commit };
}

const loadingPanel = (
  <div className="flex flex-col gap-4">
    <Skeleton width="third" />
    <Skeleton shape="row" />
  </div>
);

export function SettingsGeneral({ copy, state, areas, onSave, onRetry }: SettingsGeneralProps) {
  const data = state.status === "ready" ? state.data : null;
  const workspace = usePanel(data?.workspace, (v) => onSave?.("workspace", v));
  const profile = usePanel(data?.profile, (v) => onSave?.("profile", v));
  const preferences = usePanel(data?.preferences, (v) => onSave?.("preferences", v));
  const save = (panel: { status: Status; commit: () => void }) => <SaveState state={panel.status} onSave={panel.commit} label={copy.save} savedLabel={copy.saved} />;

  return (
    <SettingsLayout title={copy.title} description={copy.description} areas={areas} current="general">
      {state.status === "error" ? (
        <InlineAlert tone="error" live title={state.message} action={onRetry ? <Button size="sm" onClick={onRetry}>Try again</Button> : undefined}>
          {state.lastGood ?? "Check your connection, then try again."}
        </InlineAlert>
      ) : (
        <>
          <SettingsSection title={copy.workspace.title} description={copy.workspace.description} footer={data ? save(workspace) : undefined}>
            {workspace.values ? (
              <>
                <TextInput label={copy.workspace.name} value={workspace.values.name} onChange={(e) => workspace.edit({ name: e.target.value })} />
                <TextInput label={copy.workspace.url} prefix={copy.workspace.urlPrefix} description={copy.workspace.urlHelp} value={workspace.values.slug} onChange={(e) => workspace.edit({ slug: e.target.value })} />
              </>
            ) : (
              loadingPanel
            )}
          </SettingsSection>
          <SettingsSection title={copy.profile.title} description={copy.profile.description} footer={data ? save(profile) : undefined}>
            {profile.values ? (
              <>
                <TextInput label={copy.profile.name} value={profile.values.name} autoComplete="name" onChange={(e) => profile.edit({ name: e.target.value })} />
                <TextInput label={copy.profile.email} type="email" autoComplete="email" description={copy.profile.emailHelp} value={profile.values.email} onChange={(e) => profile.edit({ email: e.target.value })} />
              </>
            ) : (
              loadingPanel
            )}
          </SettingsSection>
          <SettingsSection title={copy.preferences.title} description={copy.preferences.description} footer={data ? save(preferences) : undefined}>
            {preferences.values && data ? (
              <>
                <Select label={copy.preferences.timezone} placeholder={copy.preferences.choose} options={data.timezones} value={preferences.values.timezone} onValueChange={(v) => preferences.edit({ timezone: v })} />
                <div className="flex flex-col gap-2">
                  <span className="text-body font-medium text-text">{copy.preferences.dateFormat}</span>
                  <Segmented label={copy.preferences.dateFormat} options={data.dateFormats} value={preferences.values.dateFormat} onValueChange={(v) => preferences.edit({ dateFormat: v })} className="self-start" />
                </div>
              </>
            ) : (
              loadingPanel
            )}
          </SettingsSection>
        </>
      )}
    </SettingsLayout>
  );
}
