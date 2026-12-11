"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { ring } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type SegmentedOption = { value: string; label: string; icon?: ReactNode; disabled?: boolean };

export type SegmentedProps = {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Names the choice for screen readers: "Editor mode". */
  label: string;
  size?: "sm" | "md";
  /** Layout only. */
  className?: string;
};

/** Two to five views of the same content, one always chosen: Rich text or Source, Day or Week. As wide as its options; full width on a phone. */
export function Segmented({ options, value, defaultValue, onValueChange, label, size = "md", className }: SegmentedProps) {
  return (
    <ToggleGroup
      data-kit="Segmented"
      aria-label={label}
      value={value === undefined ? undefined : [value]}
      defaultValue={value === undefined ? [defaultValue ?? options[0]?.value ?? ""] : undefined}
      onValueChange={(next) => {
        const chosen = next[0];
        if (chosen !== undefined) onValueChange?.(String(chosen)); // one stays chosen: ignore the click that would clear it
      }}
      className={cx("flex w-full gap-0.5 rounded-control border border-border bg-surface-raised p-0.5 tablet:inline-flex tablet:w-auto", className)}
    >
      {options.map((o) => (
        <Toggle
          key={o.value}
          value={o.value}
          disabled={o.disabled}
          className={cx(
            "flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-chip px-3 text-body font-medium text-text-muted transition-[background-color,color] duration-(--motion-duration-color) ease-hover hover:text-text data-[pressed]:bg-surface data-[pressed]:text-text data-[pressed]:shadow-raised data-[disabled]:cursor-not-allowed data-[disabled]:text-text-faint pointer-coarse:min-h-11 pointer-coarse:min-w-11 tablet:flex-none",
            size === "sm" ? "h-(--control-h-sm)" : "h-(--control-h-md)",
            ring,
          )}
        >
          {o.icon}
          {o.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
