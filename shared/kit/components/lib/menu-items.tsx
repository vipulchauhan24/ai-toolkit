import { Separator } from "@base-ui/react/separator";
import type { ReactNode } from "react";
import { cx } from "./cx";
import { Check, ChevronRight, iconProps } from "./icons";
import { listItem, popup, popupMotion, positioner } from "./styles";
import { Kbd } from "../basic/Kbd";

// What a Menu and a ContextMenu share: the entries they take and the way each is drawn. Both give the parts of
// their Base UI component (Menu or ContextMenu, which have the same part names) to `renderMenu`.

export type MenuEntry =
  | { type?: "item"; label: string; onSelect?: () => void; shortcut?: string[]; tone?: "danger"; disabled?: boolean; href?: string; icon?: ReactNode }
  | { type: "checkbox"; label: string; checked?: boolean; defaultChecked?: boolean; onCheckedChange?: (checked: boolean) => void; disabled?: boolean }
  | { type: "radio-group"; label?: string; value?: string; defaultValue?: string; onValueChange?: (value: string) => void; items: { value: string; label: string }[] }
  | { type: "group"; label: string; items: MenuEntry[] }
  | { type: "submenu"; label: string; items: MenuEntry[] }
  | { type: "heading"; label: string; detail?: string }
  | { type: "separator" };

// The parts are typed loosely: Menu and ContextMenu expose the same names but are separate modules.
/* eslint-disable @typescript-eslint/no-explicit-any */
type Parts = Record<string, any>;

const indicatorSlot = "flex size-4 flex-none items-center justify-center text-text-muted";
const danger = "text-error data-[highlighted]:bg-error-soft";

function Row({ entry, P }: { entry: MenuEntry; P: Parts }): ReactNode {
  switch (entry.type) {
    case "separator":
      return <Separator className="-mx-1 my-1 h-px bg-border" />;
    case "checkbox":
      return (
        <P.CheckboxItem checked={entry.checked} defaultChecked={entry.defaultChecked} onCheckedChange={entry.onCheckedChange} disabled={entry.disabled} className={listItem}>
          <span className={indicatorSlot}>
            <P.CheckboxItemIndicator>
              <Check {...iconProps} />
            </P.CheckboxItemIndicator>
          </span>
          {entry.label}
        </P.CheckboxItem>
      );
    case "radio-group":
      return (
        <P.Group>
          {entry.label ? <P.GroupLabel className="px-2 py-1.5 text-meta font-medium text-text-muted">{entry.label}</P.GroupLabel> : null}
          <P.RadioGroup value={entry.value} defaultValue={entry.defaultValue} onValueChange={entry.onValueChange}>
            {entry.items.map((item) => (
              <P.RadioItem key={item.value} value={item.value} className={listItem}>
                <span className={indicatorSlot}>
                  <P.RadioItemIndicator>
                    <Check {...iconProps} />
                  </P.RadioItemIndicator>
                </span>
                {item.label}
              </P.RadioItem>
            ))}
          </P.RadioGroup>
        </P.Group>
      );
    case "heading":
      return (
        <P.Group>
          <P.GroupLabel className="flex flex-col px-2 py-1.5">
            <span className="truncate text-body font-medium text-text">{entry.label}</span>
            {entry.detail ? <span className="truncate text-meta font-normal text-text-muted">{entry.detail}</span> : null}
          </P.GroupLabel>
        </P.Group>
      );
    case "group":
      return (
        <P.Group>
          <P.GroupLabel className="px-2 py-1.5 text-meta font-medium text-text-muted">{entry.label}</P.GroupLabel>
          {entry.items.map((item, i) => (
            <Row key={i} entry={item} P={P} />
          ))}
        </P.Group>
      );
    case "submenu":
      return (
        <P.SubmenuRoot>
          <P.SubmenuTrigger className={cx(listItem, "justify-between data-[popup-open]:bg-surface-active")}>
            {entry.label}
            <ChevronRight {...iconProps} className="text-text-muted" />
          </P.SubmenuTrigger>
          <P.Portal>
            <P.Positioner sideOffset={4} className={positioner}>
              <P.Popup className={cx(popup, popupMotion, "min-w-48 p-1 outline-none")}>
                {entry.items.map((item, i) => (
                  <Row key={i} entry={item} P={P} />
                ))}
              </P.Popup>
            </P.Positioner>
          </P.Portal>
        </P.SubmenuRoot>
      );
    default: {
      const Item = entry.href ? P.LinkItem : P.Item;
      return (
        <Item {...(entry.href ? { href: entry.href } : {})} disabled={entry.disabled} onClick={entry.onSelect} className={cx(listItem, entry.tone === "danger" && danger)}>
          {entry.icon}
          <span className="flex-1 truncate">{entry.label}</span>
          {entry.shortcut ? <Kbd keys={entry.shortcut} /> : null}
        </Item>
      );
    }
  }
}

/** The portal, positioner and popup of a menu, with its entries. */
export function MenuPopup({ entries, P, positionerProps }: { entries: MenuEntry[]; P: Parts; positionerProps?: Record<string, unknown> }) {
  return (
    <P.Portal>
      <P.Positioner sideOffset={4} className={positioner} {...positionerProps}>
        <P.Popup data-kit="MenuPopup" className={cx(popup, popupMotion, "min-w-48 p-1 outline-none")}>
          {entries.map((entry, i) => (
            <Row key={i} entry={entry} P={P} />
          ))}
        </P.Popup>
      </P.Positioner>
    </P.Portal>
  );
}
