"use client";

import { useState } from "react";
import { Bold, iconProps, Italic, LinkIcon, List, Plus } from "@kit/components/lib/icons";
import { Toolbar } from "@kit/components/structure/Toolbar";
import { Section } from "./ui";

export default function ToolbarMatrix() {
  const [style, setStyle] = useState({ bold: true, italic: false });
  return (
    <>
      <Section title="Toolbar" note="Icon actions in groups. One tab stop: arrow keys move along the row. Every icon has a name and a tooltip; a toggle is pressed while it is on.">
        <Toolbar
          label="Formatting"
          groups={[
            {
              label: "Text style",
              items: [
                { id: "bold", label: "Bold", shortcut: ["Ctrl", "B"], icon: <Bold {...iconProps} />, pressed: style.bold, onClick: () => setStyle((s) => ({ ...s, bold: !s.bold })) },
                { id: "italic", label: "Italic", shortcut: ["Ctrl", "I"], icon: <Italic {...iconProps} />, pressed: style.italic, onClick: () => setStyle((s) => ({ ...s, italic: !s.italic })) },
              ],
            },
            {
              label: "Insert",
              items: [
                { id: "link", label: "Link", icon: <LinkIcon {...iconProps} /> },
                { id: "list", label: "List", icon: <List {...iconProps} /> },
                { id: "add", label: "Add block", icon: <Plus {...iconProps} />, disabled: true },
              ],
            },
          ]}
        />
      </Section>
    </>
  );
}
