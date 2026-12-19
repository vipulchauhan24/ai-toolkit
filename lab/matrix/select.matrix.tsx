import { Select } from "@kit/components/basic/Select";
import { Over, overKind, Section } from "./ui";

const roles = [
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
  { value: "viewer", label: "Viewer" },
  { value: "billing", label: "Billing contact" },
  { value: "auditor", label: "Auditor" },
];
const grouped = [
  { label: "Can edit", options: roles.slice(0, 3) },
  { label: "Read only", options: roles.slice(3) },
];
const column = "grid w-full grid-cols-1 gap-4 tablet:grid-cols-2";

export default function SelectMatrix({ open }: { open?: string }) {
  const over = overKind(open);
  if (over) {
    return (
      <Section title={`Popup open inside a ${over}`} note={`Opened for the check: the popup shows over the ${over} and its scrim.`}>
        <Over kind={over}>
          <div className="min-h-80">
            <Select label="Role" options={roles} defaultValue="member" defaultOpen />
          </div>
        </Over>
      </Section>
    );
  }
  if (open === "list") {
    return (
      <Section title="Open list" note="The list, opened for the check, with room below it.">
        <div className="min-h-96 max-w-form">
          <Select label="Role" groups={grouped} defaultValue="member" defaultOpen />
        </div>
      </Section>
    );
  }
  return (
    <>
      <Section title="Single" note="One choice from six or more. Fewer than six, all visible, is a radio group.">
        <div className={column}>
          <Select label="Role" options={roles} placeholder="Choose a role" name="role" />
          <Select label="Role" options={roles} defaultValue="admin" description="Admins manage members, not billing." name="role2" />
          <Select label="Role" options={roles} optional name="role3" />
          <Select label="Role" options={roles} error="Choose a role for this member." name="role4" />
          <Select label="Role" options={roles} disabled defaultValue="owner" name="role5" />
          <Select label="Role, medium" options={roles} size="md" defaultValue="member" />
        </div>
      </Section>
      <Section title="Groups" note="Choices under group labels.">
        <div className={column}>
          <Select label="Role" groups={grouped} defaultValue="member" />
        </div>
      </Section>
    </>
  );
}
