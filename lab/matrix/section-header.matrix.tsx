import { Button } from "@kit/components/basic/Button";
import { TextLink } from "@kit/components/basic/TextLink";
import { SectionHeader } from "@kit/components/structure/SectionHeader";
import { Case, Section } from "./ui";

export default function SectionHeaderMatrix() {
  return (
    <>
      <Section title="Section header" note="A 16px heading, its count in grey, and one action at the right.">
        <div className="flex flex-col gap-6">
          <Case label="Title only">
            <SectionHeader title="Recent payments" />
          </Case>
          <Case label="With a count and a link">
            <SectionHeader title="Invoices" count={27} action={<TextLink href="#" variant="standalone">View all</TextLink>} />
          </Case>
          <Case label="With a button">
            <SectionHeader title="Members" count={8} action={<Button variant="ghost">Invite</Button>} />
          </Case>
          <Case label="Level 3, under another section">
            <SectionHeader level={3} title="Overdue" count={4} />
          </Case>
        </div>
      </Section>
    </>
  );
}
