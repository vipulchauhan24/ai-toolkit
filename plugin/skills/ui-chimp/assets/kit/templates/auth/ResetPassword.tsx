"use client";

import { useState, type FormEvent } from "react";
import { Button } from "../../components/basic/Button";
import { TextInput } from "../../components/basic/TextInput";
import { TextLink } from "../../components/basic/TextLink";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { fill } from "../screen-state";
import { AuthLayout } from "./AuthLayout";
import type { ResetCopy, ResetState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. Reset a password: the email, then "check your email" with a way to send
// the link again. It never says whether an account exists for the address.

export type ResetPasswordProps = {
  copy: ResetCopy;
  state: ResetState;
  onSubmit?: (email: string) => void;
  signInHref?: string;
};

export function ResetPassword({ copy, state, onSubmit, signInHref = "#sign-in" }: ResetPasswordProps) {
  const data = state.status === "ready" ? state.data : null;
  const busy = state.status === "loading";
  const [email, setEmail] = useState(data?.email ?? "");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit?.(email);
  };
  const sent = Boolean(data?.sent);
  return (
    <AuthLayout
      product={copy.product}
      title={sent ? copy.sentTitle : copy.title}
      description={sent ? fill(copy.sent, { email: data?.email ?? "" }) : copy.description}
      footer={<TextLink variant="standalone" href={signInHref}>{copy.back}</TextLink>}
    >
      {state.status === "error" ? (
        <InlineAlert tone="error" live title={state.message}>
          {state.lastGood}
        </InlineAlert>
      ) : null}
      {sent ? (
        <Button size="lg" onClick={() => onSubmit?.(data?.email ?? "")}>
          {copy.resend}
        </Button>
      ) : (
        <form className="flex flex-col gap-4" onSubmit={submit} aria-busy={busy || undefined}>
          <TextInput label={copy.email} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} />
          <Button type="submit" variant="primary" size="lg" loading={busy}>
            {copy.submit}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
