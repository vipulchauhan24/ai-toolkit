"use client";

import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { ringInset } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type TabItem = {
  value: string;
  label: string;
  /** What shows under the tab when it is chosen. */
  content: ReactNode;
  /** A count beside the label, such as the rows in a filtered list. Computed from the rows in view. */
  count?: number;
  disabled?: boolean;
};

export type TabsProps = {
  tabs: TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** `underline` sits on a full-width rule; `pill` sits on a raised pill, for tabs inside a panel or a toolbar. */
  variant?: "underline" | "pill";
  /** Names the set of tabs for screen readers: "Invoice sections". */
  label: string;
  /** Layout only. */
  className?: string;
};

const tab =
  "relative z-10 flex flex-none cursor-pointer items-center gap-2 whitespace-nowrap px-3 text-body font-medium text-text-muted transition-colors duration-(--motion-duration-color) ease-hover hover:text-text data-[active]:text-text data-[disabled]:cursor-not-allowed data-[disabled]:text-text-faint pointer-coarse:min-h-11";

/** Several views of one thing, one shown at a time. Arrow keys move between tabs; the tab and its panel are linked. */
export function Tabs({ tabs, value, defaultValue, onValueChange, variant = "underline", label, className }: TabsProps) {
  const pill = variant === "pill";
  return (
    <BaseTabs.Root data-kit="Tabs" value={value} defaultValue={defaultValue ?? tabs[0]?.value} onValueChange={onValueChange ? (v) => onValueChange(String(v)) : undefined} className={cx("flex min-w-0 flex-col gap-4", className)}>
      <div className="max-w-full overflow-x-auto">
        <BaseTabs.List aria-label={label} className={cx("relative flex w-max min-w-full", pill ? "w-fit min-w-0 gap-0.5 rounded-control border border-border bg-surface-raised p-0.5" : "border-b border-border")}>
          {tabs.map((t) => (
            <BaseTabs.Tab key={t.value} value={t.value} disabled={t.disabled} className={cx(tab, ringInset, pill ? "h-(--control-h-sm) rounded-chip" : "h-(--control-h-lg)")}>
              {t.label}
              {t.count !== undefined ? <span className="rounded-chip bg-surface-active px-1.5 text-meta tabular-nums text-text-muted">{t.count}</span> : null}
            </BaseTabs.Tab>
          ))}
          <BaseTabs.Indicator
            className={cx(
              "absolute left-(--active-tab-left) w-(--active-tab-width) transition-[left,width] duration-(--motion-duration-tab) ease-out-strong",
              pill ? "top-(--active-tab-top) h-(--active-tab-height) rounded-chip bg-surface shadow-raised" : "bottom-0 h-0.5 bg-text",
            )}
          />
        </BaseTabs.List>
      </div>
      {tabs.map((t) => (
        <BaseTabs.Panel key={t.value} value={t.value} className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
          {t.content}
        </BaseTabs.Panel>
      ))}
    </BaseTabs.Root>
  );
}
