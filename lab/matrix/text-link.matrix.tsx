import { TextLink } from "@kit/components/basic/TextLink";
import { Case, Row, Section } from "./ui";

export default function TextLinkMatrix() {
  return (
    <>
      <Section title="Inline" note="Underlined, so it is never told apart from text by colour alone.">
        <p className="max-w-reading">
          Every skill is a folder with a <TextLink href="#skill-file">SKILL.md</TextLink> file. Read the{" "}
          <TextLink href="#format">format guide</TextLink> before you start, then check the folder with the{" "}
          <TextLink href="#checker">script check</TextLink>.
        </p>
      </Section>
      <Section title="Standalone" note="A bold label and an arrow, on its own line. External links say so.">
        <Row>
          <Case label="standalone">
            <TextLink href="#gallery" variant="standalone">
              Open the gallery
            </TextLink>
          </Case>
          <Case label="standalone, external">
            <TextLink href="#docs" variant="standalone" external>
              Read the documentation
            </TextLink>
          </Case>
          <Case label="inline, external">
            <p>
              See the{" "}
              <TextLink href="#docs" external>
                vendor documentation
              </TextLink>{" "}
              for the limits.
            </p>
          </Case>
        </Row>
      </Section>
    </>
  );
}
