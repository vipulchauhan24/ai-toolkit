import { ThemeSwitch } from "@kit/components/foundations/ThemeSwitch";
import { Section } from "./ui";

export default function ThemeSwitchMatrix() {
  return (
    <Section title="Theme switch" note="System, light, dark. The choice is remembered in this browser. The page header carries the same switch.">
      <div>
        <ThemeSwitch />
      </div>
    </Section>
  );
}
