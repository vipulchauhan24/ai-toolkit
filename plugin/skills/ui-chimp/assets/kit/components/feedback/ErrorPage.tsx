import type { ReactNode } from "react";
import { CopyButton } from "../basic/CopyButton";
import { cx } from "../lib/cx";
import { Drawing } from "../lib/drawings";

// Written for React 19 and Tailwind CSS 4.3. No client code of its own: the copy button is a client component.

export type ErrorPageProps = {
  /** "not-found" (404), "server" (500) or "no-access" (403). Each has a default title and sentence; pass your own words in the product's voice. */
  kind: "not-found" | "server" | "no-access";
  title?: string;
  description?: ReactNode;
  /** The way back: a primary Button, "Go to overview" or "Try again". */
  action?: ReactNode;
  /** A second way: a standalone link, "Contact support", "Switch workspace". */
  secondary?: ReactNode;
  /** An error ID a person can send to support, shown in mono with a copy button. */
  reference?: string;
  /** The product's mark and name above, when the page stands outside the app shell. */
  product?: ReactNode;
  /** Draws it inside another page (a section with an h2) instead of as the whole page (main with an h1). */
  embedded?: boolean;
  /** Layout only. */
  className?: string;
};

const defaults = {
  "not-found": { code: "404", drawing: "search", title: "This page does not exist", description: "The link may be old, or the page was moved or deleted. Check the address, or go back to where you were." },
  server: { code: "500", drawing: "plug", title: "This page could not load", description: "The problem is on our side. Try again in a moment; if it keeps failing, send us the error ID below." },
  "no-access": { code: "403", drawing: "lock", title: "You do not have access to this page", description: "Ask an admin of this workspace to give you access, or switch to a workspace you belong to." },
} as const;

/** A whole screen for a page that cannot be shown: what happened in words, the way back, and an ID for support. */
export function ErrorPage({ kind, title, description, action, secondary, reference, product, embedded = false, className }: ErrorPageProps) {
  const d = defaults[kind];
  const Root = embedded ? "section" : "main";
  const Heading = embedded ? "h2" : "h1";
  return (
    <Root data-kit="ErrorPage" aria-label={embedded ? title ?? d.title : undefined} className={cx("flex flex-col items-center justify-center gap-8 px-4 py-12", !embedded && "min-h-dvh bg-page", className)}>
      {product ? <div className="flex items-center gap-2 text-body font-semibold text-text">{product}</div> : null}
      <div className="flex max-w-md flex-col items-center gap-5 text-center">
        <Drawing name={d.drawing} className="w-30" />
        <div className="flex flex-col items-center gap-2">
          <p className="m-0 font-mono text-meta text-text-muted">Error {d.code}</p>
          <Heading className="m-0 text-title font-semibold text-text">{title ?? d.title}</Heading>
          <p className="m-0 text-body text-text-muted">{description ?? d.description}</p>
        </div>
        {action || secondary ? (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {action}
            {secondary}
          </div>
        ) : null}
        {reference ? (
          <p className="m-0 flex items-center gap-1 text-meta text-text-muted">
            Error ID <code className="font-mono text-text">{reference}</code>
            <CopyButton value={reference} label="Copy error ID" />
          </p>
        ) : null}
      </div>
    </Root>
  );
}
