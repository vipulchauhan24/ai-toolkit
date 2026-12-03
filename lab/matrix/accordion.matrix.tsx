import { Accordion } from "@kit/components/basic/Accordion";
import { Section } from "./ui";

const items = [
  { value: "files", title: "What goes in a skill folder?", content: <p>A SKILL.md file, and optionally scripts, references and assets beside it.</p> },
  { value: "check", title: "How is a skill checked?", content: <p>The script check runs in your browser. It never blocks the download.</p> },
  { value: "keys", title: "Where does my key go?", content: <p>It stays in this tab unless you tick Remember. It is never exported.</p> },
  { value: "gone", title: "Unavailable section", content: null, disabled: true },
];

export default function AccordionMatrix() {
  return (
    <>
      <Section title="One open at a time" note="Rows on rules, not cards. The chevron turns when a section is open.">
        <div className="max-w-reading">
          <Accordion items={items} defaultValue={["files"]} />
        </div>
      </Section>
      <Section title="Several open" note="`multiple` lets sections stay open together.">
        <div className="max-w-reading">
          <Accordion items={items.slice(0, 3)} multiple defaultValue={["files", "check"]} />
        </div>
      </Section>
    </>
  );
}
