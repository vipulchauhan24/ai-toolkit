"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import { StatusPill } from "../../components/basic/Badge";
import { Button } from "../../components/basic/Button";
import { Segmented } from "../../components/basic/Segmented";
import { TextInput } from "../../components/basic/TextInput";
import { ListRows } from "../../components/data/ListRows";
import { EmptyState } from "../../components/feedback/EmptyState";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { iconProps, Search } from "../../components/lib/icons";
import { Container } from "../../components/structure/Layout";
import { PageHeader } from "../../components/structure/PageHeader";
import { SectionHeader } from "../../components/structure/SectionHeader";
import { fill } from "../screen-state";
import type { SearchCopy, SearchResult, SearchState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. Search results in the AppShell's canvas: the search, the kinds with their
// counts, then the results grouped by kind (five each under "All"), the matched words marked.

export type SearchResultsProps = {
  copy: SearchCopy;
  state: SearchState;
  /** Called as the person types; the screen fetches and passes a new state. */
  onQuery?: (query: string) => void;
  onRetry?: () => void;
};

/** The title with every match of the query marked. */
function marked(text: string, query: string): ReactNode {
  const q = query.trim();
  if (!q) return text;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"));
  return parts.map((part, i) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark key={i} className="rounded-chip bg-accent-soft text-accent-soft-text">
        {part}
      </mark>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

const panel = "flex min-w-0 flex-col gap-3 rounded-panel border border-border bg-surface p-(--card-pad)";

export function SearchResults({ copy, state, onQuery, onRetry }: SearchResultsProps) {
  const data = state.status === "ready" ? state.data : null;
  const [query, setQuery] = useState(data?.query ?? "");
  const [kind, setKind] = useState("all");
  useEffect(() => setQuery(data?.query ?? ""), [data?.query]);
  const results = data?.results ?? [];
  const count = (id: string) => (id === "all" ? results.length : results.filter((r) => r.kind === id).length);
  const groups = copy.kinds.filter((k) => k.id !== "all" && (kind === "all" || kind === k.id)).map((k) => ({ ...k, items: results.filter((r) => r.kind === k.id) })).filter((g) => g.items.length);
  const rows = (items: SearchResult[]) =>
    items.map((r) => ({ id: r.id, title: marked(r.title, data?.query ?? ""), meta: r.meta, value: r.value, href: r.href, status: r.status ? <StatusPill status={r.status.tone}>{r.status.label}</StatusPill> : undefined }));

  return (
    <Container size="page" className="py-8">
      <div className="flex flex-col gap-(--section-gap)">
        <PageHeader title={copy.title} description={data && results.length ? fill(copy.summary, { count: String(results.length), query: data.query }) : undefined} />
        <div className="flex flex-col gap-4">
          <TextInput label={copy.search.label} type="search" placeholder={copy.search.placeholder} prefix={<Search {...iconProps} />} value={query} onChange={(e) => {
            setQuery(e.target.value);
            onQuery?.(e.target.value);
          }} />
          <Segmented label={copy.search.label} options={copy.kinds.map((k) => ({ value: k.id, label: data ? `${k.label} ${count(k.id)}` : k.label }))} value={kind} onValueChange={setKind} className="self-start" />
        </div>
        {state.status === "error" ? (
          <InlineAlert tone="error" live title={state.message} action={onRetry ? <Button size="sm" onClick={onRetry}>Try again</Button> : undefined}>
            {state.lastGood ?? "Try again in a moment."}
          </InlineAlert>
        ) : state.status === "loading" ? (
          <section aria-label={copy.title} className={panel}>
            <ListRows label={copy.title} rows={[]} loading lines={2} max={5} />
          </section>
        ) : results.length === 0 && data ? (
          <section aria-label={copy.title} className={panel}>
            <EmptyState
              icon={<Search {...iconProps} />}
              title={fill(copy.none.title, { query: data.query })}
              description={copy.none.description}
              action={<Button onClick={() => { setQuery(""); onQuery?.(""); }}>{copy.none.clear}</Button>}
            />
          </section>
        ) : (
          groups.map((g) => (
            <section key={g.id} aria-label={g.label} className={panel}>
              <SectionHeader title={g.label} count={g.items.length} action={kind === "all" && g.items.length > 5 ? <Button size="sm" variant="ghost" onClick={() => setKind(g.id)}>{copy.viewAll}</Button> : undefined} />
              <ListRows label={g.label} rows={rows(g.items)} max={kind === "all" ? 5 : undefined} />
            </section>
          ))
        )}
      </div>
    </Container>
  );
}
