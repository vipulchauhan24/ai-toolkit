import { TextArea } from "@kit/components/basic/TextArea";
import { Section } from "./ui";

const column = "grid w-full grid-cols-1 gap-4 tablet:grid-cols-2";

export default function TextAreaMatrix() {
  return (
    <>
      <Section title="Default, help and optional">
        <div className={column}>
          <TextArea label="Description" name="description" description="Say what the skill does and when to use it." placeholder="Reviews a document and lists its gaps." />
          <TextArea label="Notes" name="notes" optional />
        </div>
      </Section>
      <Section title="Grows with its text" note="Three lines to start, sixteen at most, then it scrolls.">
        <div className={column}>
          <TextArea
            label="Steps"
            name="steps"
            defaultValue={"1. Read the document.\n2. List every unstated assumption.\n3. List every step that is skipped.\n4. Write the gaps as a table.\n5. Say what you could not check."}
          />
        </div>
      </Section>
      <Section title="Error, disabled and read only">
        <div className={column}>
          <TextArea label="Description" name="bad" defaultValue="Does things." error="Say what the skill does and what it produces. One sentence is enough." />
          <TextArea label="Description" name="off" disabled defaultValue="Locked while the check runs." />
          <TextArea label="Check output" name="out" readOnly defaultValue="3 findings. Fix the name first." />
        </div>
      </Section>
    </>
  );
}
