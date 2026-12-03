import { Button } from "@kit/components/basic/Button";
import { Tooltip } from "@kit/components/basic/Tooltip";
import { iconProps, Search } from "@kit/components/lib/icons";
import { Case, Row, Section } from "./ui";

export default function TooltipMatrix({ open }: { open?: string }) {
  if (open === "tip") {
    return (
      <Section title="Open tooltip" note="Opened for the check, with room around it.">
        <div className="flex min-h-48 items-center justify-center">
          <Tooltip content="Search payments" shortcut={["Ctrl", "K"]} defaultOpen>
            <Button iconOnly aria-label="Search payments">
              <Search {...iconProps} />
            </Button>
          </Tooltip>
        </div>
      </Section>
    );
  }
  return (
    <Section title="Hover or focus" note="A short hint, with the shortcut after it. A touch screen has no hover, so nothing a person needs lives only here.">
      <Row>
        <Case label="words">
          <Tooltip content="Download all files as a zip">
            <Button>Download</Button>
          </Tooltip>
        </Case>
        <Case label="words and a shortcut">
          <Tooltip content="Search payments" shortcut={["Ctrl", "K"]}>
            <Button iconOnly aria-label="Search payments">
              <Search {...iconProps} />
            </Button>
          </Tooltip>
        </Case>
        <Case label="below">
          <Tooltip content="Opens a new tab" side="bottom">
            <Button variant="ghost">Docs</Button>
          </Tooltip>
        </Case>
      </Row>
    </Section>
  );
}
