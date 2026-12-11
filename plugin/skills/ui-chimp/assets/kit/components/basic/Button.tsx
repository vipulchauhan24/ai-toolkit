"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "../lib/cx";
import { variants } from "../lib/variants";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

const button = variants({
  base: "inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap rounded-control border text-body font-medium transition-[background-color,border-color,color,transform] duration-(--motion-duration-color) ease-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:scale-(--motion-scale-press) data-[disabled]:cursor-not-allowed data-[disabled]:border-border data-[disabled]:bg-surface-raised data-[disabled]:text-text-faint data-[disabled]:active:scale-100 aria-busy:cursor-progress pointer-coarse:min-h-11 pointer-coarse:min-w-11",
  variants: {
    variant: {
      primary: "border-transparent bg-primary text-primary-text hover:bg-primary-hover",
      secondary: "border-border-control bg-surface text-text hover:bg-surface-raised",
      ghost: "border-transparent bg-transparent text-text hover:bg-surface-active",
      danger: "border-border-control bg-surface text-error hover:bg-error-soft",
      destructive: "border-transparent bg-error text-error-text hover:opacity-90",
    },
    size: {
      sm: "h-(--control-h-sm)",
      md: "h-(--control-h-md)",
      lg: "h-(--control-h-lg)",
    },
  },
  defaults: { variant: "secondary", size: "md" },
});

// A text button has horizontal padding by size; an icon-only button is a square of its size with none.
const padding = { sm: "px-3", md: "px-4", lg: "px-5" } as const;
const square = { sm: "w-(--control-h-sm)", md: "w-(--control-h-md)", lg: "w-(--control-h-lg)" } as const;

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "destructive";
export type ButtonSize = "sm" | "md" | "lg";

type Shared = Omit<ComponentProps<typeof BaseButton>, "children" | "className"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner, announces the busy state and ignores clicks. The button keeps its look and its focus. */
  loading?: boolean;
  /** Layout only: margin, grid placement, width. Never colour, type or padding. */
  className?: string;
};

export type ButtonProps =
  | (Shared & { iconOnly?: false; children?: ReactNode })
  | (Shared & { iconOnly: true; "aria-label": string; children?: ReactNode });

function Spinner() {
  return (
    <svg className="size-4 animate-spin motion-reduce:animate-none" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** The one button of the kit. One filled primary per screen. An icon-only button needs an aria-label. */
export function Button({ variant, size, loading = false, iconOnly = false, className, children, onClick, ...rest }: ButtonProps) {
  return (
    <BaseButton
      data-kit="Button"
      data-loading={loading ? "" : undefined}
      aria-busy={loading || undefined}
      className={cx(button({ variant, size }), iconOnly ? square[size ?? "md"] : padding[size ?? "md"], className)}
      onClick={loading ? (event) => event.preventDefault() : onClick}
      {...rest}
    >
      {loading ? <Spinner /> : null}
      {children}
    </BaseButton>
  );
}
