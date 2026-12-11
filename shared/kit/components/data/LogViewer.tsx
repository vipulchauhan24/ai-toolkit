"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Button } from "../basic/Button";
import { Segmented } from "../basic/Segmented";
import { cx } from "../lib/cx";
import { ArrowDownToLine, iconProps } from "../lib/icons";
import { ring } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type LogLine = {
  /** A stable key. */
  id: string;
  /** When, as shown: "16:09:42.118". */
  time: string;
  level: "debug" | "info" | "warn" | "error";
  text: string;
};

export type LogViewerProps = {
  /** What the log is, for a screen reader and the bar: "Build log". */
  label: string;
  /** Oldest first. Append to the array as lines arrive; the viewer follows the end while the person is at it. */
  lines: LogLine[];
  /** Lines are still arriving: a "Live" mark in the bar. */
  live?: boolean;
  /** The height of the scrolling area, in pixels. 320 by default. */
  height?: number;
  /** Layout only. */
  className?: string;
};

const levelClass = { debug: "text-text-muted", info: "text-text-muted", warn: "text-warning", error: "text-error" } as const;
const filters = [
  { value: "all", label: "All" },
  { value: "warn", label: "Warnings" },
  { value: "error", label: "Errors" },
];

/** Lines of output with their time and level: filtered by level, following new lines until the person scrolls up. */
export function LogViewer({ label, lines, live = false, height = 320, className }: LogViewerProps) {
  const box = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState("all");
  const [following, setFollowing] = useState(true);
  const shown = useMemo(
    () => lines.filter((l) => filter === "all" || (filter === "warn" ? l.level === "warn" || l.level === "error" : l.level === "error")),
    [lines, filter],
  );

  useEffect(() => {
    const el = box.current;
    if (el && following) el.scrollTop = el.scrollHeight;
  }, [shown, following]);

  function onScroll() {
    const el = box.current;
    if (!el) return;
    setFollowing(el.scrollHeight - el.scrollTop - el.clientHeight < 8);
  }

  return (
    <section data-kit="LogViewer" aria-label={label} className={cx("flex min-w-0 flex-col overflow-hidden rounded-panel border border-border bg-surface", className)}>
      <div className="flex min-h-(--control-h-lg) flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-border px-3 py-1">
        <span className="flex items-center gap-2 text-body font-medium text-text">
          {label}
          {live ? (
            <span className="flex items-center gap-1 text-meta font-normal text-text-muted">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-success motion-safe:animate-pulse" />
              Live
            </span>
          ) : null}
        </span>
        <Segmented size="sm" label="Show" options={filters} value={filter} onValueChange={setFilter} />
      </div>
      <div className="relative">
        <div
          ref={box}
          role="log"
          aria-live="off"
          aria-label={`${label}, ${shown.length} lines`}
          tabIndex={0}
          onScroll={onScroll}
          style={{ "--log-h": `${height}px` } as CSSProperties}
          className={cx("h-(--log-h) overflow-auto py-2 font-mono text-meta leading-5 [font-variant-ligatures:none]", ring, "focus-visible:-outline-offset-2")}
        >
          {shown.length === 0 ? (
            <p className="m-0 px-3 font-sans text-body text-text-muted">{lines.length === 0 ? "No output yet." : "No lines at this level."}</p>
          ) : (
            shown.map((line) => (
              <div key={line.id} className={cx("flex min-w-max gap-3 px-3", line.level === "error" && "bg-error-soft")}>
                <span className="flex-none text-text-muted tabular-nums">{line.time}</span>
                <span className={cx("w-10 flex-none", levelClass[line.level])}>{line.level}</span>
                <span className="whitespace-pre text-text">{line.text}</span>
              </div>
            ))
          )}
        </div>
        {!following ? (
          <Button
            size="sm"
            className="absolute right-3 bottom-3"
            onClick={() => {
              setFollowing(true);
              const el = box.current;
              if (el) el.scrollTop = el.scrollHeight;
            }}
          >
            <ArrowDownToLine {...iconProps} />
            Jump to latest
          </Button>
        ) : null}
      </div>
    </section>
  );
}
