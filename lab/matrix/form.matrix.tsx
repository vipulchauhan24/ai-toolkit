"use client";

import { useState } from "react";
import { Button } from "@kit/components/basic/Button";
import { Field, FieldControl, Fieldset, Form } from "@kit/components/basic/Form";
import { Select } from "@kit/components/basic/Select";
import { TextArea } from "@kit/components/basic/TextArea";
import { TextInput } from "@kit/components/basic/TextInput";
import { Cluster } from "@kit/components/structure/Layout";
import { Section } from "./ui";

const roles = [
  { value: "admin", label: "Admin" },
  { value: "member", label: "Member" },
  { value: "viewer", label: "Viewer" },
];

export default function FormMatrix() {
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  return (
    <>
      <Section title="A form" note="Fields 16px apart, errors under their field, one primary button last. Submit with a name missing to see the error.">
        <Form
          className="max-w-form"
          errors={errors}
          onFormSubmit={(values: Record<string, unknown>) => {
            if (!values.name) {
              setErrors({ name: "Enter the member's name." });
              return;
            }
            setErrors({});
            setSaving(true);
            setTimeout(() => setSaving(false), 1200);
          }}
        >
          <Fieldset legend="Invite a member" description="They get an email with a link that works for seven days.">
            <TextInput label="Name" name="name" placeholder="Imani Okafor" />
            <TextInput label="Email" name="email" type="email" placeholder="imani@example.test" />
            <Select label="Role" name="role" options={roles} defaultValue="member" />
            <TextArea label="Message" name="message" optional description="Shown in the invitation email." />
          </Fieldset>
          <Cluster>
            <Button type="submit" variant="primary" loading={saving}>
              {saving ? "Sending invite" : "Send invite"}
            </Button>
            <Button type="button" variant="ghost">
              Cancel
            </Button>
          </Cluster>
        </Form>
      </Section>
      <Section title="A field around any control" note="Field gives a label, help and an error to a control the kit has no ready-made field for.">
        <div className="max-w-form">
          <Field label="Colour" description="A native colour picker.">
            <FieldControl render={<input type="color" />} defaultValue="#1d4ed8" className="h-(--control-h-lg) w-16 cursor-pointer rounded-field border border-border-control bg-surface p-1 pointer-coarse:h-12" />
          </Field>
        </div>
      </Section>
    </>
  );
}
