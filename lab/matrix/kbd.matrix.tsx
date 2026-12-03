import { Kbd } from "@kit/components/basic/Kbd";
import { Case, Row, Section } from "./ui";

export default function KbdMatrix() {
  return (
    <Section title="Shortcuts" note="Mono, small, on a raised key. Beside the action it triggers.">
      <Row>
        <Case label="one key">
          <Kbd keys={["Esc"]} />
        </Case>
        <Case label="two keys">
          <Kbd keys={["Ctrl", "K"]} />
        </Case>
        <Case label="symbols, spoken">
          <Kbd keys={["⌘", "K"]} label="Command K" />
        </Case>
        <Case label="in a sentence">
          <p>
            Press <Kbd keys={["Ctrl", "S"]} /> to save.
          </p>
        </Case>
      </Row>
    </Section>
  );
}
