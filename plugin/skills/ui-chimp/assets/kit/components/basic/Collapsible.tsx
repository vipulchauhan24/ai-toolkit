"use client";

import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { ChevronDown, iconProps } from "../lib/icons";
import { ring } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type CollapsibleProps = {
  /** The line that opens and closes it: "Advanced options". */
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  /** Layout only. */
  className?: string;
};

/** One section that opens and closes. Several in a list that behave together are an Accordion. */
export function Collapsible({ title, children, defaultOpen, className }: CollapsibleProps) {
  return (
    <BaseCollapsible.Root data-kit="Collapsible" defaultOpen={defaultOpen} className={cx("flex min-w-0 flex-col gap-2", className)}>
      <BaseCollapsible.Trigger className={cx("group inline-flex cursor-pointer items-center gap-2 self-start rounded-chip text-body font-medium text-text pointer-coarse:min-h-11", ring)}>
        <ChevronDown {...iconProps} className="text-text-muted transition-transform duration-(--motion-duration-color) ease-out-strong group-[:not([data-panel-open])]:-rotate-90" />
        {title}
      </BaseCollapsible.Trigger>
      <BaseCollapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden text-body text-text-muted transition-[height] duration-(--motion-duration-popup) ease-out-strong data-[ending-style]:h-0 data-[starting-style]:h-0">
        {children}
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
}
