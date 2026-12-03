import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cx } from "../lib/cx";
import { ArrowRight, ArrowUpRight, iconProps } from "../lib/icons";
import { variants } from "../lib/variants";

// Written for React 19 and Tailwind CSS 4.3. A plain <a>: wrap it in your router's link by passing href as usual,
// or render your router's Link around the text with the same classes if you need client navigation.

const link = variants({
  base: "rounded-chip text-link transition-colors duration-(--motion-duration-color) ease-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
  variants: {
    variant: {
      // inside running text: underlined, so it is never told apart by colour alone
      inline: "underline decoration-1 underline-offset-2 hover:decoration-2",
      // on its own line: a bold label and an arrow
      standalone: "inline-flex items-center gap-1 font-medium no-underline hover:underline hover:underline-offset-2 pointer-coarse:min-h-11",
    },
  },
  defaults: { variant: "inline" },
});

export type TextLinkProps = Omit<ComponentPropsWithoutRef<"a">, "className" | "children"> & {
  variant?: "inline" | "standalone";
  /** Opens in a new tab, says so to screen readers, and shows the diagonal arrow. */
  external?: boolean;
  /** Layout only. */
  className?: string;
  children: ReactNode;
};

/** A link. `inline` sits in text; `standalone` has an arrow and stands on its own line. */
export function TextLink({ variant, external = false, className, children, ...rest }: TextLinkProps) {
  const standalone = variant === "standalone";
  const Arrow = external ? ArrowUpRight : ArrowRight;
  return (
    <a data-kit="TextLink" className={cx(link({ variant }), className)} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : null)} {...rest}>
      {children}
      {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
      {standalone || external ? <Arrow {...iconProps} /> : null}
    </a>
  );
}
