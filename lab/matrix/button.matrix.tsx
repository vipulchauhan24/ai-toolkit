import { Button, type ButtonSize, type ButtonVariant } from "@kit/components/basic/Button";
import { ArrowRight, iconProps, Sun } from "@kit/components/lib/icons";
import { Case, Row, Section } from "./ui";

const variants: ButtonVariant[] = ["primary", "secondary", "ghost", "danger", "destructive"];
const sizes: ButtonSize[] = ["sm", "md", "lg"];

export default function ButtonMatrix() {
  return (
    <>
      <Section title="Variants and sizes" note="One filled primary per screen. Danger is outlined, in the error colour. Destructive is filled: only in a confirm dialog that names what is lost.">
        {sizes.map((size) => (
          <Row key={size}>
            {variants.map((variant) => (
              <Case key={variant} label={`${variant}, ${size}`}>
                <Button variant={variant} size={size}>
                  Save changes
                </Button>
              </Case>
            ))}
          </Row>
        ))}
      </Section>
      <Section title="With an icon">
        <Row>
          <Button variant="primary">
            Continue
            <ArrowRight {...iconProps} />
          </Button>
          <Button>
            <Sun {...iconProps} />
            Light
          </Button>
        </Row>
      </Section>
      <Section title="Icon only" note="Needs an aria-label. A square of its size.">
        <Row>
          {sizes.map((size) => (
            <Case key={size} label={size}>
              <Button iconOnly aria-label="Switch to light" size={size}>
                <Sun {...iconProps} />
              </Button>
            </Case>
          ))}
        </Row>
      </Section>
      <Section title="States" note="Loading keeps the look and the focus. Disabled stays legible.">
        <Row>
          <Case label="loading, primary">
            <Button variant="primary" loading>
              Saving
            </Button>
          </Case>
          <Case label="loading, secondary">
            <Button loading>Saving</Button>
          </Case>
          {variants.map((variant) => (
            <Case key={variant} label={`disabled, ${variant}`}>
              <Button variant={variant} disabled>
                Save changes
              </Button>
            </Case>
          ))}
        </Row>
      </Section>
      <Section title="A long label" note="A button never wraps its label; the row wraps instead.">
        <Row>
          <Button variant="primary">Download all skills as one zip folder</Button>
        </Row>
      </Section>
    </>
  );
}
