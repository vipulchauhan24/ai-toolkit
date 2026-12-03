"use client";

import { useState } from "react";
import { Tag } from "@kit/components/basic/Tag";
import { Row, Section } from "./ui";

export default function TagMatrix() {
  const [tags, setTags] = useState(["Overdue", "Harbour & Pine", "Over $1,000"]);
  return (
    <>
      <Section title="Removable" note="The remove button is named after the tag. Remove one to see the rest keep their size.">
        <Row>
          {tags.map((tag) => (
            <Tag key={tag} onRemove={() => setTags((all) => all.filter((t) => t !== tag))}>
              {tag}
            </Tag>
          ))}
          {tags.length === 0 ? <span className="text-text-muted">No filters.</span> : null}
        </Row>
      </Section>
      <Section title="Fixed" note="A tag with nothing to remove.">
        <Row>
          <Tag>Draft</Tag>
          <Tag>Reviewed</Tag>
        </Row>
      </Section>
    </>
  );
}
