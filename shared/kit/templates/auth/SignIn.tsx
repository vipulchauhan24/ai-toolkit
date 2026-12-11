"use client";

import { useState, type FormEvent } from "react";
import { Button } from "../../components/basic/Button";
import { TextInput } from "../../components/basic/TextInput";
import { TextLink } from "../../components/basic/TextLink";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { fill } from "../screen-state";
import { AuthLayout } from "./AuthLayout";
import type { SignInCopy, SignInState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. Sign in: email and password, the way to reset it, and other ways in.

export type SignInProps = {
  copy: SignInCopy;
  state: SignInState;
  onSubmit?: (email: string, password: string) => void;
  onProvider?: (id: string) => void;
  forgotHref?: string;
  signUpHref?: string;
};

export function SignIn({ copy, state, onSubmit, onProvider, forgotHref = "#reset", signUpHref = "#sign-up" }: SignInProps) {
  const data = state.status === "ready" ? state.data : null;
  const busy = state.status === "loading";
  const [email, setEmail] = useState(data?.email ?? "");
  const [password, setPassword] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit?.(email, password);
  };
  return (
    <AuthLayout
      product={copy.product}
      title={copy.title}
      footer={
        <>
          {copy.noAccount} <TextLink href={signUpHref}>{copy.signUp}</TextLink>
        </>
      }
    >
      {state.status === "error" ? (
        <InlineAlert tone="error" live title={state.message}>
          {state.lastGood}
        </InlineAlert>
      ) : null}
      <form className="flex flex-col gap-4" onSubmit={submit} aria-busy={busy || undefined}>
        <TextInput label={copy.email} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy} />
        <div className="flex flex-col gap-2">
          <TextInput label={copy.password} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={busy} />
          <span className="self-end text-meta">
            <TextLink variant="standalone" href={forgotHref}>{copy.forgot}</TextLink>
          </span>
        </div>
        <Button type="submit" variant="primary" size="lg" loading={busy}>
          {copy.submit}
        </Button>
      </form>
      {data && data.providers.length ? (
        <div className="flex flex-col gap-3">
          <p className="m-0 flex items-center gap-3 text-meta text-text-muted before:h-px before:flex-1 before:bg-border before:content-[''] after:h-px after:flex-1 after:bg-border after:content-['']">{copy.or}</p>
          {data.providers.map((p) => (
            <Button key={p.id} size="lg" onClick={() => onProvider?.(p.id)}>
              {p.mark ? <img src={p.mark} alt="" width={16} height={16} /> : null}
              {fill(copy.continueWith, { provider: p.name })}
            </Button>
          ))}
        </div>
      ) : null}
    </AuthLayout>
  );
}
