"use client";

import { useState, type FormEvent } from "react";
import { Button } from "../../components/basic/Button";
import { Checkbox } from "../../components/basic/Checkbox";
import { CodeInput } from "../../components/basic/CodeInput";
import { TextLink } from "../../components/basic/TextLink";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { fill } from "../screen-state";
import { AuthLayout } from "./AuthLayout";
import type { TwoStepCopy, TwoStepState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. The second step of signing in: a six-digit code from an app or a text
// message, sent as soon as the last digit is typed, with a backup code as the way out.

export type TwoStepCodeProps = {
  copy: TwoStepCopy;
  state: TwoStepState;
  onSubmit?: (code: string, trust: boolean) => void;
  backupHref?: string;
  signInHref?: string;
};

export function TwoStepCode({ copy, state, onSubmit, backupHref = "#backup", signInHref = "#sign-in" }: TwoStepCodeProps) {
  const data = state.status === "ready" ? state.data : null;
  const busy = state.status === "loading";
  const [code, setCode] = useState("");
  const [trust, setTrust] = useState(false);
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (code.length === 6) onSubmit?.(code, trust);
  };
  return (
    <AuthLayout
      product={copy.product}
      title={copy.title}
      description={data?.method === "sms" ? fill(copy.sms, { phone: data.phone ?? "" }) : copy.app}
      footer={<TextLink variant="standalone" href={signInHref}>{copy.back}</TextLink>}
    >
      {state.status === "error" ? (
        <InlineAlert tone="error" live title={state.message}>
          {state.lastGood}
        </InlineAlert>
      ) : null}
      <form className="flex flex-col gap-4" onSubmit={submit} aria-busy={busy || undefined}>
        <CodeInput label={copy.code} value={code} onValueChange={setCode} onComplete={(v) => onSubmit?.(v, trust)} disabled={busy} autoFocus />
        <Checkbox label={copy.trust} checked={trust} onCheckedChange={(on) => setTrust(on)} disabled={busy} />
        <Button type="submit" variant="primary" size="lg" loading={busy}>
          {copy.submit}
        </Button>
        <span className="self-center text-body">
          <TextLink variant="standalone" href={backupHref}>{copy.backup}</TextLink>
        </span>
      </form>
    </AuthLayout>
  );
}
