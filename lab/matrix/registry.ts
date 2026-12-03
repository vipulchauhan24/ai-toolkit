import type { ComponentType } from "react";
import ButtonMatrix from "./button.matrix";
import LayoutMatrix from "./layout.matrix";
import TextAreaMatrix from "./text-area.matrix";
import TextInputMatrix from "./text-input.matrix";
import TextLinkMatrix from "./text-link.matrix";
import ThemeSwitchMatrix from "./theme-switch.matrix";

/** Every matrix page of the lab: the route name, its title and the group of the kit it belongs to. */
export const matrices: Record<string, { title: string; group: string; component: ComponentType }> = {
  "theme-switch": { title: "Theme switch", group: "foundations", component: ThemeSwitchMatrix },
  button: { title: "Button", group: "basic", component: ButtonMatrix },
  "text-link": { title: "Link", group: "basic", component: TextLinkMatrix },
  "text-input": { title: "Text input", group: "basic", component: TextInputMatrix },
  "text-area": { title: "Text area", group: "basic", component: TextAreaMatrix },
  layout: { title: "Layout primitives", group: "structure", component: LayoutMatrix },
};
