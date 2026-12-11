"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";
import { ring } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type SwitchProps = Omit<ComponentProps<typeof BaseSwitch.Root>, "children" | "className"> & {
  /** What it turns on: "Email me about overdue invoices". A switch takes effect at once. */
  label: string;
  /** What happens when it is on, or when it is off. */
  description?: ReactNode;
  /** Layout only. */
  className?: string;
};

/** An on and off setting that applies when it is flipped. The label sits left and the switch right, in a settings row. */
export function Switch({ label, description, className, ...root }: SwitchProps) {
  return (
    <label data-kit="Switch" className={cx("flex cursor-pointer items-start justify-between gap-4 has-[[data-disabled]]:cursor-not-allowed pointer-coarse:min-h-11", className)}>
      <span className="flex min-w-0 flex-col">
        <span className="text-body font-medium text-text">{label}</span>
        {description ? <span className="text-meta text-text-muted">{description}</span> : null}
      </span>
      <BaseSwitch.Root
        className={cx(
          "mt-0.5 inline-flex h-5 w-9 flex-none cursor-pointer items-center rounded-full bg-text-faint transition-colors duration-(--motion-duration-color) ease-hover data-[checked]:bg-success data-[disabled]:cursor-not-allowed data-[disabled]:bg-border-control",
          ring,
        )}
        {...root}
      >
        <BaseSwitch.Thumb className="block size-4 translate-x-0.5 rounded-full bg-surface shadow-raised transition-transform duration-(--motion-duration-color) ease-out-strong data-[checked]:translate-x-4.5" />
      </BaseSwitch.Root>
    </label>
  );
}
