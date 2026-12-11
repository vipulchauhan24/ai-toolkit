import type { CSSProperties } from "react";
import { CopyButton } from "../basic/CopyButton";
import { cx } from "../lib/cx";
import { highlight, tokenClass, type Language } from "../lib/highlight";
import { ring } from "../lib/styles";

// Written for React 19 and Tailwind CSS 4.3. No client code of its own: the copy button is a client component.

export type CodeBlockProps = {
  code: string;
  /** Colours the code. "text" leaves it plain. */
  language?: Language;
  /** A file name or what the snippet is, in the bar above the code: "install.sh". Also names the copy button. */
  title?: string;
  /** Numbers at the left. On by default for more than three lines. */
  lineNumbers?: boolean;
  /** A copy button in the bar. On by default. */
  copy?: boolean;
  /** Lines to mark, counted from 1. */
  marked?: number[];
  /** Wraps long lines instead of scrolling sideways. */
  wrap?: boolean;
  /** Scrolls the code inside the block past this height, in pixels. */
  maxHeight?: number;
  /** Layout only. */
  className?: string;
};

/** A snippet of code: a bar with its name and a copy button, then the code in the mono face, coloured by the deal's roles. */
export function CodeBlock({ code, language = "text", title, lineNumbers, copy = true, marked = [], wrap = false, maxHeight, className }: CodeBlockProps) {
  const text = code.replace(/\n$/, "");
  const lines = highlight(text, language);
  const numbered = lineNumbers ?? lines.length > 3;
  const name = title ?? (language === "text" ? "Code" : `${language} code`);
  return (
    <figure data-kit="CodeBlock" className={cx("m-0 flex min-w-0 flex-col overflow-hidden rounded-panel border border-border bg-surface-raised", className)}>
      {title || copy ? (
        <figcaption className="flex min-h-(--control-h-md) items-center justify-between gap-3 border-b border-border px-3">
          <span className="truncate font-mono text-meta text-text-muted">{title ?? ""}</span>
          {copy ? <CopyButton value={text} label={`Copy ${title ?? "code"}`} /> : null}
        </figcaption>
      ) : null}
      <pre
        tabIndex={0}
        aria-label={name}
        style={maxHeight ? ({ "--code-h": `${maxHeight}px` } as CSSProperties) : undefined}
        className={cx("m-0 overflow-auto py-3 font-mono text-meta leading-5 [font-variant-ligatures:none]", maxHeight !== undefined && "max-h-(--code-h)", ring, "focus-visible:-outline-offset-2")}
      >
        <code className={cx("grid min-w-max", wrap && "min-w-0")}>
          {lines.map((tokens, i) => (
            <span key={i} className={cx("flex px-3", marked.includes(i + 1) && "bg-selection")}>
              {numbered ? (
                <span aria-hidden="true" className="w-8 flex-none pr-3 text-right text-text-muted tabular-nums select-none">
                  {i + 1}
                </span>
              ) : null}
              <span className={cx(wrap ? "break-words whitespace-pre-wrap" : "whitespace-pre")}>
                {tokens.length ? tokens.map((t, k) => (
                  <span key={k} className={tokenClass[t.kind]}>
                    {t.text}
                  </span>
                )) : "​"}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
