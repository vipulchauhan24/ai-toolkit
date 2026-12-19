import { Combobox } from "@kit/components/basic/Combobox";
import { Over, overKind, Section } from "./ui";

const people = [
  { value: "imani", label: "Imani Okafor" },
  { value: "joaquin", label: "Joaquín Reyes" },
  { value: "priya", label: "Priya Raman" },
  { value: "tomasz", label: "Tomasz Wiśniewski" },
  { value: "elin", label: "Elin Sørensen" },
  { value: "marcus", label: "Marcus Bell" },
];
const column = "grid w-full grid-cols-1 gap-4 tablet:grid-cols-2";

export default function ComboboxMatrix({ open }: { open?: string }) {
  const over = overKind(open);
  if (over) {
    return (
      <Section title={`Popup open inside a ${over}`} note={`Opened for the check: the popup shows over the ${over} and its scrim.`}>
        <Over kind={over}>
          <div className="min-h-80">
            <Combobox label="Assignee" options={people} defaultValue="priya" defaultOpen />
          </div>
        </Over>
      </Section>
    );
  }
  if (open === "list") {
    return (
      <Section title="Open list" note="The list, opened for the check, with room below it.">
        <div className="min-h-96 max-w-form">
          <Combobox label="Assignee" options={people} defaultValue="priya" defaultOpen />
        </div>
      </Section>
    );
  }
  return (
    <>
      <Section title="Single" note="Type to search, then pick. Use it when the list is long enough to search.">
        <div className={column}>
          <Combobox label="Assignee" options={people} placeholder="Search people" name="assignee" />
          <Combobox label="Assignee" options={people} defaultValue="priya" description="Who is chasing this invoice." name="assignee2" />
          <Combobox label="Assignee" options={people} error="Choose someone to chase this invoice." name="assignee3" />
          <Combobox label="Assignee" options={people} disabled defaultValue="imani" />
        </div>
      </Section>
      <Section title="Several, as chips" note="Each chosen value is a chip you can remove.">
        <div className="flex max-w-reading flex-col gap-4">
          <Combobox label="Watchers" options={people} multiple defaultValue={["imani", "elin"]} placeholder="Add people" name="watchers" />
          <Combobox label="Reviewers" options={people} multiple placeholder="Add people" optional />
        </div>
      </Section>
    </>
  );
}
