"use client";

import { useMemo, useRef, useState, type CSSProperties, type DragEvent, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { ChevronRight, File, FileBraces, FileCode, FileImage, FilePlus, FileText, Folder, FolderOpen, FolderPlus, GripVertical, iconProps, Trash2 } from "../lib/icons";
import { ringInset } from "../lib/styles";
import { Button } from "../basic/Button";

// Written for React 19 and Tailwind CSS 4.3. An ARIA tree drawn flat: one row per visible item with its level, its
// place among its siblings and its set size, so the focus ring sits on the row and never around an open folder.
// Read-only unless it is given `onCreate`, `onDelete` or `onMove`: then it adds, deletes and moves, by pointer and by key.

export type TreeNode = {
  /** A stable key: the path, "src/app/page.tsx". For a tree that moves, an id that does not change with the place keeps the focus on the row. */
  id: string;
  /** The name shown: "page.tsx". */
  name: string;
  /** A folder has children, even an empty list. */
  children?: TreeNode[];
  /** Replaces the icon the name's extension gives: a file-type mark fetched by icons.mjs, as an <img>. */
  icon?: ReactNode;
  /** A short mark at the right: a change letter ("M"), a count, a Badge. */
  meta?: ReactNode;
  /** No move and no delete: "SKILL.md". Other rows can still be dropped beside it. */
  locked?: boolean;
};

/** What a person asked to add: where (a folder's id, or null for the top), a file or a folder, and the name they typed. */
export type NewEntry = { parent: string | null; kind: "file" | "folder"; name: string };

/** What a move asks for: the node, the folder it goes into (null for the top), and its place in that folder's list once it has left the old one. */
export type TreeMove = { node: TreeNode; parent: string | null; index: number };

export type TreeLabels = {
  newFile: string;
  newFolder: string;
  /** The name of the field where a new name is typed. */
  name: string;
  /** Said when Enter is pressed on an empty name. */
  nameNeeded: string;
  /** The name of a row's delete button. */
  remove: (name: string) => string;
};

const defaultLabels: TreeLabels = {
  newFile: "New file",
  newFolder: "New folder",
  name: "Name",
  nameNeeded: "Enter a name.",
  remove: (name) => `Delete ${name}`,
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
  /** Adds the "New file" and "New folder" buttons and the field where the name is typed. Called with what was typed, once it is valid. */
  onCreate?: (entry: NewEntry) => void;
  /** Says what is wrong with a name, or nothing. The tree does not know what names a product allows. */
  validateName?: (entry: NewEntry) => string | undefined;
  /** Adds a delete button to every row but a locked one, and the Delete key. The product confirms, or offers Undo. */
  onDelete?: (node: TreeNode) => void;
  /** Lets a row be dragged to a new place, and moved with Alt and the arrow keys. */
  onMove?: (move: TreeMove) => void;
  /** The words of the buttons and the field. */
  labels?: Partial<TreeLabels>;
  /** Layout only. */
  className?: string;
};

type Row = { node: TreeNode; depth: number; parent: string | null; pos: number; size: number };
type Zone = "before" | "into" | "after";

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

const idsUnder = (node: TreeNode): string[] => [node.id, ...(node.children ?? []).flatMap(idsUnder)];

const indent = "pl-[calc(var(--depth)*12px+4px)]";

/**
 * Files and folders: open and close by click or arrow keys, one file selected, 12px of indent a level, rows 28px tall.
 * With `onCreate`, `onDelete` or `onMove` it is an editor of the tree. The tree keeps one tab stop. Delete removes the row,
 * Alt with Up or Down moves it among its siblings, Alt with Left takes it out of its folder and Alt with Right puts it into the
 * folder above it. A row can also be dragged by its handle. The tree never changes `nodes` itself: it says what was asked.
 */
export function TreeView({ label, nodes, selected, onSelect, defaultExpanded = [], onCreate, validateName, onDelete, onMove, labels, className }: TreeViewProps) {
  const text = { ...defaultLabels, ...labels };
  const editing = Boolean(onCreate || onDelete || onMove);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(defaultExpanded));
  const [focused, setFocused] = useState<string | null>(null);
  const [creating, setCreating] = useState<{ kind: "file" | "folder"; parent: string | null } | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [drop, setDrop] = useState<{ id: string | null; zone: Zone } | null>(null);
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
  const byId = useMemo(() => new Map(rows.map((r) => [r.node.id, r])), [rows]);

  const current = (focused && byId.has(focused) ? focused : null) ?? selected ?? rows[0]?.node.id ?? null;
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

  // ----------------------------------------------------------------------------------------------- adding
  const startCreating = (kind: "file" | "folder") => {
    const row = current ? byId.get(current) : undefined;
    const parent = row ? (row.node.children ? row.node.id : row.parent) : null;
    if (parent) toggle(parent, true);
    setDraft("");
    setError(null);
    setCreating({ kind, parent });
  };
  const stopCreating = () => {
    setCreating(null);
    setError(null);
  };
  const commit = () => {
    if (!creating) return;
    const name = draft.trim();
    if (!name) {
      setError(text.nameNeeded);
      return;
    }
    const entry: NewEntry = { parent: creating.parent, kind: creating.kind, name };
    const problem = validateName?.(entry);
    if (problem) {
      setError(problem);
      return;
    }
    onCreate?.(entry);
    stopCreating();
  };

  // ------------------------------------------------------------------------------------------- moving
  const place = (dragged: Row, target: Row | null, zone: Zone): TreeMove | null => {
    const siblings = (id: string | null) => (id === null ? nodes.length : (byId.get(id)?.node.children?.length ?? 0));
    let parent: string | null;
    let index: number;
    if (!target) {
      parent = null;
      index = siblings(null);
    } else if (zone === "into" && target.node.children) {
      parent = target.node.id;
      index = siblings(parent);
    } else {
      parent = target.parent;
      index = target.pos - 1 + (zone === "after" ? 1 : 0);
    }
    // the index is where the node lands once it has left its old place
    if (dragged.parent === parent) {
      if (dragged.pos - 1 < index) index -= 1;
      if (index === dragged.pos - 1) return null;
    }
    return { node: dragged.node, parent, index };
  };
  const send = (move: TreeMove | null) => {
    if (!move || !onMove) return;
    if (move.parent) toggle(move.parent, true);
    onMove(move);
  };
  const moveByKey = (row: Row, key: string) => {
    const pos = row.pos - 1;
    if (key === "ArrowUp" && pos > 0) send({ node: row.node, parent: row.parent, index: pos - 1 });
    else if (key === "ArrowDown" && pos < row.size - 1) send({ node: row.node, parent: row.parent, index: pos + 1 });
    else if (key === "ArrowLeft" && row.parent !== null) {
      const up = byId.get(row.parent);
      if (up) send({ node: row.node, parent: up.parent, index: up.pos });
    } else if (key === "ArrowRight") {
      const above = rows.find((r) => r.parent === row.parent && r.pos === row.pos - 1);
      if (above?.node.children) send({ node: row.node, parent: above.node.id, index: above.node.children.length });
    }
  };
  const zoneFor = (event: DragEvent<HTMLLIElement>, row: Row): Zone => {
    const box = event.currentTarget.getBoundingClientRect();
    const y = (event.clientY - box.top) / box.height;
    if (row.node.children) return y < 0.25 ? "before" : y > 0.75 && !expanded.has(row.node.id) ? "after" : "into";
    return y < 0.5 ? "before" : "after";
  };
  const draggedRow = dragging ? byId.get(dragging) : undefined;
  const forbidden = useMemo(() => new Set(draggedRow ? idsUnder(draggedRow.node) : []), [draggedRow]);

  // --------------------------------------------------------------------------------------------- keys
  function onKeyDown(event: KeyboardEvent<HTMLLIElement>, row: Row, index: number) {
    if (event.target !== event.currentTarget) return; // a key typed in a button of the row is the button's
    if (event.altKey) {
      if (onMove && !row.node.locked && event.key.startsWith("Arrow")) {
        event.preventDefault();
        moveByKey(row, event.key);
      }
      return;
    }
    if ((event.key === "Delete" || event.key === "Backspace") && onDelete && !row.node.locked) {
      event.preventDefault();
      onDelete(row.node);
      moveTo(rows[index + 1]?.node.id ?? rows[index - 1]?.node.id);
      return;
    }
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

  // The field for a new name sits under the last row of the folder it is for (or at the foot of the tree).
  const afterRow = (() => {
    if (!creating) return -2;
    if (creating.parent === null) return rows.length - 1;
    const at = rows.findIndex((r) => r.node.id === creating.parent);
    const folder = rows[at];
    if (!folder) return rows.length - 1;
    let end = at;
    while ((rows[end + 1]?.depth ?? -1) > folder.depth) end += 1;
    return end;
  })();
  const fieldDepth = creating && creating.parent !== null ? (byId.get(creating.parent)?.depth ?? -1) + 1 : 0;

  const field = creating ? (
    <li key="new-name" role="none" style={{ "--depth": fieldDepth } as CSSProperties} className={cx("flex flex-col gap-1 py-1 pr-2", indent)}>
      <div className="flex items-center gap-1.5">
        <span aria-hidden="true" className="size-4 flex-none" />
        <span aria-hidden="true" className="flex flex-none items-center text-text-muted">
          {creating.kind === "folder" ? <Folder {...iconProps} /> : <File {...iconProps} />}
        </span>
        <input
          autoFocus
          value={draft}
          aria-label={text.name}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "tree-name-error" : undefined}
          onChange={(e) => {
            setDraft(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commit();
            } else if (e.key === "Escape") {
              e.preventDefault();
              stopCreating();
            }
          }}
          onBlur={stopCreating}
          className={cx(
            "h-(--control-h-sm) min-w-0 flex-1 rounded-field border bg-surface px-2 text-body text-text pointer-coarse:h-11",
            error ? "border-error" : "border-border-control",
            ringInset,
          )}
        />
      </div>
      {error ? (
        <p id="tree-name-error" role="alert" className="m-0 text-meta text-error">
          {error}
        </p>
      ) : null}
    </li>
  ) : null;

  return (
    <div data-kit="TreeView" className={cx("flex min-w-0 flex-col gap-1", className)}>
      {onCreate ? (
        <div className="flex flex-wrap items-center gap-1">
          <Button size="sm" variant="ghost" onClick={() => startCreating("file")}>
            <FilePlus {...iconProps} />
            {text.newFile}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => startCreating("folder")}>
            <FolderPlus {...iconProps} />
            {text.newFolder}
          </Button>
        </div>
      ) : null}
      <ul
        role="tree"
        aria-label={label}
        onDragOver={(e) => {
          if (!draggedRow || e.target !== e.currentTarget) return;
          e.preventDefault();
          setDrop({ id: null, zone: "into" });
        }}
        onDrop={(e) => {
          if (!draggedRow || e.target !== e.currentTarget) return;
          e.preventDefault();
          send(place(draggedRow, null, "into"));
          setDragging(null);
          setDrop(null);
        }}
        className={cx("m-0 flex list-none flex-col p-0 text-body", drop && drop.id === null && "rounded-control bg-surface-raised")}
      >
        {rows.map((row, index) => {
          const open = expanded.has(row.node.id);
          const isSelected = selected === row.node.id;
          const movable = Boolean(onMove) && !row.node.locked;
          const removable = Boolean(onDelete) && !row.node.locked;
          const over = drop && drop.id === row.node.id ? drop.zone : null;
          return (
            <FragmentRow key={row.node.id} after={index === afterRow ? field : null}>
              <li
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
                aria-keyshortcuts={editing && !row.node.locked ? [removable ? "Delete" : "", movable ? "Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight" : ""].filter(Boolean).join(" ") || undefined : undefined}
                tabIndex={row.node.id === current ? 0 : -1}
                draggable={movable || undefined}
                onDragStart={(e) => {
                  if (!movable) return;
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", row.node.id);
                  setDragging(row.node.id);
                }}
                onDragEnd={() => {
                  setDragging(null);
                  setDrop(null);
                }}
                onDragOver={(e) => {
                  if (!draggedRow || forbidden.has(row.node.id)) return;
                  e.preventDefault();
                  e.stopPropagation();
                  const zone = zoneFor(e, row);
                  if (!drop || drop.id !== row.node.id || drop.zone !== zone) setDrop({ id: row.node.id, zone });
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrop((d) => (d && d.id === row.node.id ? null : d));
                }}
                onDrop={(e) => {
                  if (!draggedRow || forbidden.has(row.node.id)) return;
                  e.preventDefault();
                  e.stopPropagation();
                  send(place(draggedRow, row, zoneFor(e, row)));
                  setDragging(null);
                  setDrop(null);
                }}
                onFocus={(e) => {
                  if (e.target === e.currentTarget) setFocused(row.node.id);
                }}
                onClick={() => {
                  setFocused(row.node.id);
                  choose(row);
                }}
                onKeyDown={(e) => onKeyDown(e, row, index)}
                style={{ "--depth": row.depth } as CSSProperties}
                className={cx(
                  "relative flex h-(--control-h-sm) cursor-pointer items-center gap-1.5 rounded-control pr-2 select-none pointer-coarse:min-h-11",
                  indent,
                  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                  isSelected ? "bg-surface-active text-text" : "text-text-muted hover:bg-surface-raised hover:text-text",
                  dragging === row.node.id && "opacity-50",
                  over === "before" && "before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-focus",
                  over === "after" && "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-focus",
                  over === "into" && "outline-2 -outline-offset-2 outline-focus",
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
                {movable ? (
                  <span aria-hidden="true" className="flex size-7 flex-none cursor-grab items-center justify-center text-text-faint pointer-coarse:size-11">
                    <GripVertical {...iconProps} />
                  </span>
                ) : null}
                {removable ? (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={text.remove(row.node.name)}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete?.(row.node);
                    }}
                    className={cx("flex size-7 flex-none cursor-pointer items-center justify-center rounded-chip text-text-muted hover:bg-surface-active hover:text-text pointer-coarse:size-11", ringInset)}
                  >
                    <Trash2 {...iconProps} />
                  </button>
                ) : null}
              </li>
            </FragmentRow>
          );
        })}
        {afterRow === -1 ? field : null}
      </ul>
    </div>
  );
}

/** A row, and the field for a new name when it goes straight after this row. */
function FragmentRow({ children, after }: { children: ReactNode; after: ReactNode }) {
  return (
    <>
      {children}
      {after}
    </>
  );
}
