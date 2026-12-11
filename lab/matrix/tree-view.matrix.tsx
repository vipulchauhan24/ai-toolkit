"use client";

import { useState } from "react";
import { TreeView, type TreeNode } from "@kit/components/data/TreeView";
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

export default function TreeViewMatrix() {
  const [selected, setSelected] = useState("src/app/page.tsx");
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
    </>
  );
}
