import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { cx } from "../lib/cx";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type SeparatorProps = {
  orientation?: "horizontal" | "vertical";
  /** `subtle` for the rules between rows; `default` for the line between sections. */
  tone?: "subtle" | "default";
  /** Layout only: margin, grid placement. */
  className?: string;
};

/** A 1px rule. Rows use the subtle tone, 3 to 7% darker than the surface. */
export function Separator({ orientation = "horizontal", tone = "default", className }: SeparatorProps) {
  return (
    <BaseSeparator
      data-kit="Separator"
      orientation={orientation}
      className={cx("shrink-0", tone === "subtle" ? "bg-border-subtle" : "bg-border", orientation === "horizontal" ? "h-px w-full" : "h-auto w-px self-stretch", className)}
    />
  );
}
