"use client";

import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { ChevronRight, File, FileBraces, FileCode, FileImage, FileText, Folder, FolderOpen, iconProps } from "../lib/icons";

// Written for React 19 and Tailwind CSS 4.3. An ARIA tree drawn flat: one row per visible item with its level, its
// place among its siblings and its set size, so the focus ring sits on the row and never around an open folder.

export type TreeNode = {
  /** A stable key: the path, "src/app/page.tsx". */
  id: string;
  /** The name shown: "page.tsx". */
  name: string;
  /** A folder has children, even an empty list. */
  children?: TreeNode[];
  /** Replaces the icon the name's extension gives: a file-type mark fetched by icons.mjs, as an <img>. */
  icon?: ReactNode;
  /** A short mark at the right: a change letter ("M"), a count, a Badge. */
  meta?: ReactNode;
};

export type TreeViewProps = {
  /** What the tree holds, for a screen reader: "Files". */
  label: string;
  nodes: TreeNode[];
  /** The selected file's ID. */
  selected?: string;
  /** Called when a file is chosen by a click, Enter or Space. Folders open and close instead. */
  onSelect?: (node: TreeNode) => void;
  /** Folders open at first. */
  defaultExpanded?: string[];
  /** Layout only. */
  className?: string;
};

type Row = { node: TreeNode; depth: number; parent: string | null; pos: number; size: number };

const byExtension: [RegExp, typeof File][] = [
  [/\.(tsx?|jsx?|mjs|cjs|py|go|rs|rb|java|kt|swift|c|cpp|h|cs|php|sh|css|scss|html|vue|svelte|sql)$/i, FileCode],
  [/\.(json|ya?ml|toml|lock|env|ini|xml)$/i, FileBraces],
  [/\.(png|jpe?g|gif|webp|avif|svg|ico)$/i, FileImage],
  [/\.(md|mdx|txt|rst|pdf|docx?|csv|tsv|log)$/i, FileText],
];

function iconFor(node: TreeNode, open: boolean): ReactNode {
  if (node.icon) return node.icon;
  if (node.children) return open ? <FolderOpen {...iconProps} /> : <Folder {...iconProps} />;
  const Icon = byExtension.find(([re]) => re.test(node.name))?.[1] ?? File;
  return <Icon {...iconProps} />;
}

/** Files and folders: open and close by click or arrow keys, one file selected, 12px of indent a level, rows 28px tall. */
export function TreeView({ label, nodes, selected, onSelect, defaultExpanded = [], className }: TreeViewProps) {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(defaultExpanded));
  const [focused, setFocused] = useState<string | null>(null);
  const items = useRef(new Map<string, HTMLLIElement>());

  const rows = useMemo(() => {
    const out: Row[] = [];
    const walk = (list: TreeNode[], depth: number, parent: string | null) => {
      list.forEach((node, i) => {
        out.push({ node, depth, parent, pos: i + 1, size: list.length });
        if (node.children && expanded.has(node.id)) walk(node.children, depth + 1, node.id);
      });
    };
    walk(nodes, 0, null);
    return out;
  }, [nodes, expanded]);

  const current = focused ?? selected ?? rows[0]?.node.id ?? null;
  const toggle = (id: string, open?: boolean) =>
    setExpanded((was) => {
      const next = new Set(was);
      if (open ?? !next.has(id)) next.add(id);
      else next.delete(id);
      return next;
    });
  const moveTo = (id: string | null | undefined) => {
    if (!id) return;
    setFocused(id);
    items.current.get(id)?.focus();
  };
  const choose = (row: Row) => (row.node.children ? toggle(row.node.id) : onSelect?.(row.node));

  function onKeyDown(event: KeyboardEvent<HTMLLIElement>, row: Row, index: number) {
    const open = expanded.has(row.node.id);
    const keys: Record<string, () => void> = {
      ArrowDown: () => moveTo(rows[index + 1]?.node.id),
      ArrowUp: () => moveTo(rows[index - 1]?.node.id),
      Home: () => moveTo(rows[0]?.node.id),
      End: () => moveTo(rows[rows.length - 1]?.node.id),
      ArrowRight: () => {
        if (!row.node.children) return;
        if (!open) toggle(row.node.id, true);
        else moveTo(rows[index + 1]?.parent === row.node.id ? rows[index + 1]?.node.id : undefined);
      },
      ArrowLeft: () => (row.node.children && open ? toggle(row.node.id, false) : moveTo(row.parent)),
      Enter: () => choose(row),
      " ": () => choose(row),
    };
    const run = keys[event.key];
    if (!run) return;
    event.preventDefault();
    run();
  }

  return (
    <ul data-kit="TreeView" role="tree" aria-label={label} className={cx("m-0 flex list-none flex-col p-0 text-body", className)}>
      {rows.map((row, index) => {
        const open = expanded.has(row.node.id);
        const isSelected = selected === row.node.id;
        return (
          <li
            key={row.node.id}
            ref={(el) => {
              if (el) items.current.set(row.node.id, el);
              else items.current.delete(row.node.id);
            }}
            role="treeitem"
            aria-level={row.depth + 1}
            aria-posinset={row.pos}
            aria-setsize={row.size}
            aria-expanded={row.node.children ? open : undefined}
            aria-selected={row.node.children ? undefined : isSelected}
            tabIndex={row.node.id === current ? 0 : -1}
            onFocus={() => setFocused(row.node.id)}
            onClick={() => {
              setFocused(row.node.id);
              choose(row);
            }}
            onKeyDown={(e) => onKeyDown(e, row, index)}
            style={{ "--depth": row.depth } as CSSProperties}
            className={cx(
              "flex h-(--control-h-sm) cursor-pointer items-center gap-1.5 rounded-control pr-2 pl-[calc(var(--depth)*12px+4px)] select-none pointer-coarse:min-h-11",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
              isSelected ? "bg-surface-active text-text" : "text-text-muted hover:bg-surface-raised hover:text-text",
            )}
          >
            <span aria-hidden="true" className="flex size-4 flex-none items-center justify-center">
              {row.node.children ? (
                <ChevronRight {...iconProps} size={14} className={cx("transition-transform duration-(--motion-duration-color) ease-hover", open && "rotate-90")} />
              ) : null}
            </span>
            <span aria-hidden="true" className="flex flex-none items-center">{iconFor(row.node, open)}</span>
            <span className={cx("min-w-0 flex-1 truncate", isSelected && "font-medium")}>{row.node.name}</span>
            {row.node.meta ? <span className="flex-none text-meta text-text-muted">{row.node.meta}</span> : null}
          </li>
        );
      })}
    </ul>
  );
}
