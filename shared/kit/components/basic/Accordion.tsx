"use client";

import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { ChevronDown, iconProps } from "../lib/icons";
import { ringInset } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type AccordionItem = { value: string; title: string; content: ReactNode; disabled?: boolean };

export type AccordionProps = {
  items: AccordionItem[];
  /** Lets several sections stay open at once. By default opening one closes the others. */
  multiple?: boolean;
  /** The sections open at first. */
  defaultValue?: string[];
  /** Layout only. */
  className?: string;
};

/** A list of sections that each open and close: help, an FAQ, advanced settings. Rows on rules, not cards. */
export function Accordion({ items, multiple = false, defaultValue, className }: AccordionProps) {
  return (
    <BaseAccordion.Root data-kit="Accordion" multiple={multiple} defaultValue={defaultValue} className={cx("flex w-full flex-col border-y border-border", className)}>
      {items.map((item) => (
        <BaseAccordion.Item key={item.value} value={item.value} disabled={item.disabled} className="border-b border-border-subtle last:border-b-0">
          <BaseAccordion.Header className="m-0">
            <BaseAccordion.Trigger className={cx("group flex w-full cursor-pointer items-center justify-between gap-4 py-3 text-left text-body font-medium text-text data-[disabled]:cursor-not-allowed data-[disabled]:text-text-faint pointer-coarse:min-h-11", ringInset)}>
              {item.title}
              <ChevronDown {...iconProps} className="flex-none text-text-muted transition-transform duration-(--motion-duration-color) ease-out-strong group-data-[panel-open]:rotate-180" />
            </BaseAccordion.Trigger>
          </BaseAccordion.Header>
          <BaseAccordion.Panel className="h-(--accordion-panel-height) overflow-hidden text-body text-text-muted transition-[height] duration-(--motion-duration-popup) ease-out-strong data-[ending-style]:h-0 data-[starting-style]:h-0">
            <div className="pb-4">{item.content}</div>
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  );
}
