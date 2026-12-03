import { TextInput } from "@kit/components/basic/TextInput";
import { Section } from "./ui";

const column = "grid w-full grid-cols-1 gap-4 tablet:grid-cols-2";

export default function TextInputMatrix() {
  return (
    <>
      <Section title="Sizes" note="lg for form fields, md for toolbars and filters, sm for dense rows.">
        <div className={column}>
          <TextInput label="Skill name, lg" name="lg" size="lg" placeholder="reviewer-chimp" />
          <TextInput label="Skill name, md" name="md" size="md" placeholder="reviewer-chimp" />
          <TextInput label="Skill name, sm" name="sm" size="sm" placeholder="reviewer-chimp" />
        </div>
      </Section>
      <Section title="Help, optional and error">
        <div className={column}>
          <TextInput label="Name" name="name" description="Lower case letters, numbers and hyphens." placeholder="my-skill" />
          <TextInput label="Author" name="author" optional description="Shown in the gallery." />
          <TextInput label="Name" name="bad" defaultValue="My Skill" error="The name must be lower case, with hyphens between words. Try my-skill." />
        </div>
      </Section>
      <Section title="Prefix and suffix" note="Inside the box, so one border and one focus ring surround them.">
        <div className={column}>
          <TextInput label="Amount" name="amount" prefix="$" suffix="USD" inputMode="decimal" defaultValue="1,250.00" />
          <TextInput label="Subdomain" name="sub" suffix=".example.test" defaultValue="harbour" />
        </div>
      </Section>
      <Section title="Disabled and read only" note="Disabled text stays legible.">
        <div className={column}>
          <TextInput label="Workspace" name="ws" disabled defaultValue="Harbour Studio Ltd" />
          <TextInput label="Invoice reference" name="ref" readOnly defaultValue="INV-4821" />
        </div>
      </Section>
    </>
  );
}
