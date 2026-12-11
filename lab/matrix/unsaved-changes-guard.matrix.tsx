"use client";

import { useState } from "react";
import { TextInput } from "@kit/components/basic/TextInput";
import { TextLink } from "@kit/components/basic/TextLink";
import { UnsavedChangesGuard } from "@kit/components/feedback/UnsavedChangesGuard";
import { Section } from "./ui";

export default function UnsavedChangesGuardMatrix({ open }: { open?: string }) {
  const [memo, setMemo] = useState("");
  const dirty = memo !== "";
  return (
    <>
      <Section title="Unsaved changes guard" note="Type in the field, then follow the link: the guard asks before leaving. Closing or reloading the tab gets the browser's own prompt.">
        <div className="flex max-w-reading flex-col gap-4">
          <TextInput label="Memo on INV-4821" value={memo} onChange={(e) => setMemo(e.target.value)} />
          <TextLink variant="standalone" href="/matrix/button" className="w-fit">
            Go to another page
          </TextLink>
        </div>
      </Section>
      <UnsavedChangesGuard dirty={dirty} description="Your memo on INV-4821 will be lost." defaultOpen={open === "dialog"} />
    </>
  );
}
