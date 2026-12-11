"use client";

import { Fragment, useMemo, useState } from "react";
import { cx } from "../lib/cx";
import { highlight, tokenClass, type Language } from "../lib/highlight";
import { ring } from "../lib/styles";

// Written for React 19 and Tailwind CSS 4.3.

export type DiffViewProps = {
  /** The text before the change. */
  before: string;
  /** The text after it. */
  after: string;
  /** The file or the thing changed, in the bar: "pricing.ts". */
  title?: string;
  language?: Language;
  /** Unchanged lines kept around each change; longer runs fold into a button. 3 by default. */
  context?: number;
  /** Layout only. */
  className?: string;
};

type Line = { kind: "same" | "add" | "del"; text: string; old?: number; new?: number };
type Row = Line | { kind: "fold"; lines: Line[]; at: number };

/** The line-by-line difference: the longest common run of lines kept, the rest removed or added. */
function diffLines(before: string, after: string): Line[] {
  const a = before.replace(/\n$/, "").split("\n");
  const b = after.replace(/\n$/, "").split("\n");
  const n = a.length;
  const m = b.length;
  // lengths of the longest common subsequence of a[i..] and b[j..]
  const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) lcs[i]![j] = a[i] === b[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
  const out: Line[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push({ kind: "same", text: a[i]!, old: i + 1, new: j + 1 });
      i++;
      j++;
    } else if (lcs[i + 1]![j]! >= lcs[i]![j + 1]!) out.push({ kind: "del", text: a[i]!, old: ++i });
    else out.push({ kind: "add", text: b[j]!, new: ++j });
  }
  while (i < n) out.push({ kind: "del", text: a[i]!, old: ++i });
  while (j < m) out.push({ kind: "add", text: b[j]!, new: ++j });
  return out;
}

function fold(lines: Line[], context: number): Row[] {
  const near = lines.map((_, i) => lines.slice(Math.max(0, i - context), i + context + 1).some((l) => l.kind !== "same"));
  const rows: Row[] = [];
  let run: Line[] = [];
  const flush = (at: number) => {
    if (run.length > 1) rows.push({ kind: "fold", lines: run, at });
    else rows.push(...run);
    run = [];
  };
  lines.forEach((line, i) => {
    if (near[i]) {
      flush(i);
      rows.push(line);
    } else run.push(line);
  });
  flush(lines.length);
  return rows;
}

const sign = { same: " ", add: "+", del: "−" } as const;
const said = { same: "", add: "Added: ", del: "Removed: " } as const;
const tint = { same: "", add: "bg-success-soft", del: "bg-error-soft" } as const;

/** A change to a file or a text: removed lines on a red tint with a minus, added on a green tint with a plus, unchanged runs folded. */
export function DiffView({ before, after, title, language = "text", context = 3, className }: DiffViewProps) {
  const lines = useMemo(() => diffLines(before, after), [before, after]);
  const [opened, setOpened] = useState<number[]>([]);
  const rows = useMemo(() => fold(lines, context), [lines, context]);
  const added = lines.filter((l) => l.kind === "add").length;
  const removed = lines.filter((l) => l.kind === "del").length;

  const draw = (line: Line, key: string) => {
    const tokens = highlight(line.text, language)[0] ?? [];
    return (
      <div key={key} className={cx("flex min-w-max", tint[line.kind])}>
        <span aria-hidden="true" className="w-10 flex-none pr-2 text-right text-text-muted tabular-nums select-none">{line.old ?? ""}</span>
        <span aria-hidden="true" className="w-10 flex-none pr-2 text-right text-text-muted tabular-nums select-none">{line.new ?? ""}</span>
        <span aria-hidden="true" className={cx("w-5 flex-none text-center select-none", line.kind === "add" ? "text-success" : line.kind === "del" ? "text-error" : "")}>
          {sign[line.kind]}
        </span>
        <span className="pr-4 whitespace-pre">
          <span className="sr-only">{said[line.kind]}</span>
          {tokens.length ? tokens.map((t, k) => <span key={k} className={tokenClass[t.kind]}>{t.text}</span>) : "​"}
        </span>
      </div>
    );
  };

  return (
    <figure data-kit="DiffView" className={cx("m-0 flex min-w-0 flex-col overflow-hidden rounded-panel border border-border bg-surface", className)}>
      <figcaption className="flex min-h-(--control-h-md) flex-wrap items-center justify-between gap-x-3 border-b border-border px-3">
        <span className="truncate font-mono text-meta text-text">{title ?? "Changes"}</span>
        <span className="flex gap-2 text-meta tabular-nums">
          <span className="text-success">+{added}</span>
          <span className="text-error">{"−"}{removed}</span>
          <span className="sr-only">
            {added} lines added, {removed} removed
          </span>
        </span>
      </figcaption>
      <div tabIndex={0} role="region" aria-label={`Changes to ${title ?? "the text"}`} className={cx("overflow-x-auto py-2 font-mono text-meta leading-5 [font-variant-ligatures:none]", ring, "focus-visible:-outline-offset-2")}>
        {rows.map((row, r) =>
          row.kind === "fold" ? (
            opened.includes(row.at) ? (
              <Fragment key={`f${row.at}`}>{row.lines.map((l, k) => draw(l, `f${row.at}-${k}`))}</Fragment>
            ) : (
              <button
                key={`f${row.at}`}
                type="button"
                onClick={() => setOpened((o) => [...o, row.at])}
                className={cx("flex w-full cursor-pointer items-center bg-surface-raised py-1 pl-25 text-left font-sans text-meta text-text-muted hover:text-text pointer-coarse:min-h-11", ring, "focus-visible:-outline-offset-2")}
              >
                Show {row.lines.length} unchanged lines
              </button>
            )
          ) : (
            draw(row, `l${r}`)
          ),
        )}
      </div>
    </figure>
  );
}
