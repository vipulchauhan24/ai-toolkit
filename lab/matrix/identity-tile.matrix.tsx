import { IdentityTile } from "@kit/components/basic/IdentityTile";
import { Case, Row, Section } from "./ui";

export default function IdentityTileMatrix() {
  return (
    <>
      <Section title="Sizes">
        <Row>
          {(["sm", "md", "lg", "xl"] as const).map((size) => (
            <Case key={size} label={size}>
              <IdentityTile name="Harbour Studio Ltd" size={size} />
            </Case>
          ))}
        </Row>
      </Section>
      <Section title="Tones" note="A name gives its own tone; set one to override.">
        <Row>
          {["Harbour Studio", "Northgate Dental", "Quill Print Works", "Tamsin Rowe Studio", "Fenwick Cycles"].map((name) => (
            <Case key={name} label={name}>
              <IdentityTile name={name} size="lg" />
            </Case>
          ))}
          <Case label="neutral">
            <IdentityTile name="Archive" tone="neutral" size="lg" />
          </Case>
        </Row>
      </Section>
    </>
  );
}
