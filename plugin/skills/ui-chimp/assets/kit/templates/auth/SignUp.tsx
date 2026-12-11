"use client";

import { useState, type FormEvent } from "react";
import { Button } from "../../components/basic/Button";
import { TextInput } from "../../components/basic/TextInput";
import { TextLink } from "../../components/basic/TextLink";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { fill } from "../screen-state";
import { AuthLayout } from "./AuthLayout";
import type { SignUpCopy, SignUpState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. Sign up: name, email, a password with its rule said up front, the terms,
// and other ways in. An invite fills in the email and says who sent it.

export type SignUpProps = {
  copy: SignUpCopy;
  state: SignUpState;
  onSubmit?: (values: { name: string; email: string; password: string }) => void;
  onProvider?: (id: string) => void;
  signInHref?: string;
};

export function SignUp({ copy, state, onSubmit, onProvider, signInHref = "#sign-in" }: SignUpProps) {
  const data = state.status === "ready" ? state.data : null;
  const busy = state.status === "loading";
  const [name, setName] = useState("");
  const [email, setEmail] = useState(data?.invite?.email ?? "");
  const [password, setPassword] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit?.({ name, email, password });
  };
  return (
    <AuthLayout
      product={copy.product}
      title={copy.title}
      description={data?.invite ? fill(copy.invited, data.invite) : copy.description}
      footer={
        <>
          {copy.haveAccount} <TextLink href={signInHref}>{copy.signIn}</TextLink>
        </>
      }
    >
      {state.status === "error" ? (
        <InlineAlert tone="error" live title={state.message}>
          {state.lastGood}
        </InlineAlert>
      ) : null}
      <form className="flex flex-col gap-4" onSubmit={submit} aria-busy={busy || undefined}>
        <TextInput label={copy.name} autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} disabled={busy} />
        <TextInput label={copy.email} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={busy || Boolean(data?.invite)} />
        <TextInput label={copy.password} type="password" autoComplete="new-password" required minLength={12} description={copy.passwordHelp} value={password} onChange={(e) => setPassword(e.target.value)} disabled={busy} />
        <Button type="submit" variant="primary" size="lg" loading={busy}>
          {copy.submit}
        </Button>
        <p className="m-0 text-meta text-text-muted">
          {copy.terms} <TextLink href={copy.termsHref}>{copy.termsLink}</TextLink>.
        </p>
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
