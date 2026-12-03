import { ScrollArea } from "@kit/components/basic/ScrollArea";
import { Section } from "./ui";

const files = ["SKILL.md", "scripts/validate.py", "scripts/check_trim.py", "references/format.md", "references/skill-files.md", "references/examples.md", "assets/template.md", "assets/icon.svg", "LICENSE", "README.md"];

export default function ScrollAreaMatrix() {
  return (
    <>
      <Section title="Vertical" note="A named region you can reach with the keyboard. The scrollbar appears on hover and while scrolling.">
        <ScrollArea label="Skill files" className="h-40 max-w-form rounded-panel border border-border bg-surface">
          <ul className="flex flex-col p-2">
            {files.map((f) => (
              <li key={f} className="rounded-chip px-2 py-1.5 font-mono text-meta">
                {f}
              </li>
            ))}
          </ul>
        </ScrollArea>
      </Section>
      <Section title="Horizontal" note="A wide table stays a table and scrolls inside its own frame.">
        <ScrollArea label="Wide table" direction="horizontal" className="max-w-form rounded-panel border border-border bg-surface">
          <table className="w-max text-body">
            <tbody>
              <tr>
                {["Customer", "Reference", "Issued", "Due", "Amount", "Status", "Owner", "Terms"].map((h) => (
                  <td key={h} className="px-4 py-3 whitespace-nowrap">
                    {h}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </ScrollArea>
      </Section>
    </>
  );
}
