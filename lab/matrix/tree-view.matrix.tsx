"use client";

import { useEffect, useState } from "react";
import { TreeView, type NewEntry, type TreeMove, type TreeNode } from "@kit/components/data/TreeView";
import { Case, Section } from "./ui";

const files: TreeNode[] = [
  {
    id: "src",
    name: "src",
    children: [
      {
        id: "src/app",
        name: "app",
        children: [
          { id: "src/app/page.tsx", name: "page.tsx", meta: "M" },
          { id: "src/app/layout.tsx", name: "layout.tsx" },
          { id: "src/app/invoices", name: "invoices", children: [{ id: "src/app/invoices/page.tsx", name: "page.tsx" }] },
        ],
      },
      { id: "src/lib", name: "lib", children: [{ id: "src/lib/total.ts", name: "total.ts", meta: "A" }] },
    ],
  },
  { id: "public", name: "public", children: [{ id: "public/logo.svg", name: "logo.svg" }] },
  { id: "package.json", name: "package.json" },
  { id: "README.md", name: "README.md" },
];

// A skill folder: the tree a product lets people edit. SKILL.md is locked, so it has no handle and no delete.
const skill: TreeNode[] = [
  { id: "n1", name: "SKILL.md", locked: true },
  { id: "n2", name: "references", children: [{ id: "n3", name: "format.md" }, { id: "n4", name: "examples.md" }] },
  { id: "n5", name: "scripts", children: [{ id: "n6", name: "validate.json" }] },
  { id: "n7", name: "assets", children: [] },
  { id: "n8", name: "notes.txt" },
];

const take = (list: TreeNode[], id: string): { rest: TreeNode[]; taken: TreeNode | null } => {
  let taken: TreeNode | null = null;
  const rest: TreeNode[] = [];
  for (const n of list) {
    if (n.id === id) taken = n;
    else if (n.children) {
      const inner = take(n.children, id);
      if (inner.taken) taken = inner.taken;
      rest.push({ ...n, children: inner.rest });
    } else rest.push(n);
  }
  return { rest, taken };
};
const insert = (list: TreeNode[], parent: string | null, index: number, node: TreeNode): TreeNode[] => {
  if (parent === null) return [...list.slice(0, index), node, ...list.slice(index)];
  return list.map((n) => (n.id === parent && n.children ? { ...n, children: [...n.children.slice(0, index), node, ...n.children.slice(index)] } : n.children ? { ...n, children: insert(n.children, parent, index, node) } : n));
};
const names = (list: TreeNode[], parent: string | null): string[] => (parent === null ? list : (find(list, parent)?.children ?? [])).map((n) => n.name);
const find = (list: TreeNode[], id: string): TreeNode | undefined => list.reduce<TreeNode | undefined>((hit, n) => hit ?? (n.id === id ? n : n.children ? find(n.children, id) : undefined), undefined);

function EditableTree({ naming = false }: { naming?: boolean }) {
  const [tree, setTree] = useState(skill);
  const [counter, setCounter] = useState(9);
  const [said, setSaid] = useState("Nothing yet.");
  const validate = ({ parent, kind, name }: NewEntry) => {
    if (/[\\/]/.test(name)) return "A name cannot hold a slash.";
    if (kind === "file" && !/\.(md|txt|json)$/i.test(name)) return "Files are .md, .txt or .json.";
    if (names(tree, parent).includes(name)) return `${name} is already here.`;
    return undefined;
  };
  useEffect(() => {
    if (!naming) return;
    // for the check: open the field and press Enter on a name that is not allowed, so the error shows
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => (Array.from(document.querySelectorAll("button")).find((b) => b.textContent?.trim() === "New file") as HTMLButtonElement | undefined)?.click(), 50));
    timers.push(setTimeout(() => {
      const input = document.querySelector<HTMLInputElement>('input[aria-label="Name"]');
      if (!input) return;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "notes.docx");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    }, 200));
    return () => timers.forEach(clearTimeout);
  }, [naming]);
  return (
    <div className="flex flex-col gap-3">
      <div className="max-w-80 rounded-panel border border-border bg-surface p-2">
        <TreeView
          label="Skill files"
          nodes={tree}
          defaultExpanded={["n2", "n5"]}
          onCreate={({ parent, kind, name }) => {
            const id = `n${counter}`;
            setCounter(counter + 1);
            const node: TreeNode = kind === "folder" ? { id, name, children: [] } : { id, name };
            setTree((t) => insert(t, parent, names(t, parent).length, node));
            setSaid(`Added ${kind} ${name}.`);
          }}
          validateName={validate}
          onDelete={(node) => {
            setTree((t) => take(t, node.id).rest);
            setSaid(`Deleted ${node.name}.`);
          }}
          onMove={({ node, parent, index }: TreeMove) => {
            setTree((t) => {
              const { rest, taken } = take(t, node.id);
              return taken ? insert(rest, parent, index, taken) : t;
            });
            setSaid(`Moved ${node.name} to ${parent === null ? "the top" : (find(tree, parent)?.name ?? parent)}, place ${index + 1}.`);
          }}
        />
      </div>
      <p className="m-0 text-meta text-text-muted" aria-live="polite">{said}</p>
    </div>
  );
}

export default function TreeViewMatrix({ open }: { open?: string }) {
  const [selected, setSelected] = useState("src/app/page.tsx");
  if (open === "naming") {
    return (
      <Section title="A name is being typed" note="Opened for the check: the field under the folder, with the message for a name that is not allowed.">
        <EditableTree naming />
      </Section>
    );
  }
  return (
    <>
      <Section title="Tree view" note="Folders open by click or the arrow keys; Right opens and goes in, Left closes and goes up; Enter chooses a file. 12px of indent a level, no dividers.">
        <div className="grid grid-cols-1 gap-8 desktop:grid-cols-2">
          <Case label="files, one selected">
            <div className="max-w-80 rounded-panel border border-border bg-surface p-2">
              <TreeView label="Files" nodes={files} selected={selected} onSelect={(n) => setSelected(n.id)} defaultExpanded={["src", "src/app"]} />
            </div>
          </Case>
        </div>
      </Section>
      <Section title="Editable" note="With onCreate, onDelete and onMove: New file and New folder above the tree, a handle and a delete button on every row but SKILL.md, Delete on a row, and Alt with the arrow keys to move it. Files are .md, .txt or .json.">
        <EditableTree />
      </Section>
    </>
  );
}
