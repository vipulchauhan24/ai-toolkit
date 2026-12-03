import { Button } from "@kit/components/basic/Button";
import { Dialog, DialogClose } from "@kit/components/basic/Dialog";
import { TextInput } from "@kit/components/basic/TextInput";
import { Case, Row, Section } from "./ui";

const text = "Every skill is a folder with a SKILL.md file. Add scripts, references and assets beside it and download the folder as a zip.";

export default function DialogMatrix({ open }: { open?: string }) {
  if (open === "sm" || open === "md" || open === "lg") {
    return (
      <Section title={`Open dialog, ${open}`} note="Opened for the check.">
        <Dialog title="Download the skill" description="One zip folder." size={open} defaultOpen footer={<><DialogClose>Cancel</DialogClose><Button variant="primary">Download zip</Button></>}>
          <p className="text-body text-text">{text}</p>
        </Dialog>
      </Section>
    );
  }
  if (open === "form") {
    return (
      <Section title="Open form dialog" note="Opened for the check.">
        <Dialog title="Invite a member" description="They get an email with a link that works for seven days." defaultOpen footer={<><DialogClose>Cancel</DialogClose><Button variant="primary">Send invite</Button></>}>
          <div className="flex flex-col gap-4">
            <TextInput label="Name" name="name" placeholder="Imani Okafor" />
            <TextInput label="Email" name="email" type="email" placeholder="imani@example.test" />
          </div>
        </Dialog>
      </Section>
    );
  }
  return (
    <Section title="Sizes" note="A window for one task. Focus stays inside; Escape closes it. Press a button to open one.">
      <Row>
        {(["sm", "md", "lg"] as const).map((size) => (
          <Case key={size} label={size}>
            <Dialog trigger={<Button>Open {size}</Button>} title="Download the skill" description="One zip folder." size={size} footer={<><DialogClose>Cancel</DialogClose><Button variant="primary">Download zip</Button></>}>
              <p className="text-body text-text">{text}</p>
            </Dialog>
          </Case>
        ))}
      </Row>
    </Section>
  );
}
