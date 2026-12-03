import { cx } from "../lib/cx";
import { initials, toneClass, toneFor, type Tone } from "../lib/identity";
import { variants } from "../lib/variants";

// Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.

const tile = variants({
  base: "inline-flex flex-none select-none items-center justify-center rounded-control font-semibold",
  variants: { size: { sm: "size-6 text-micro", md: "size-8 text-meta", lg: "size-10 text-body", xl: "size-14 text-lead" } },
  defaults: { size: "md" },
});

export type IdentityTileProps = {
  /** The product, workspace or object. It gives the initials and, unless `tone` is set, a stable tone. */
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  tone?: Tone;
  /** Layout only. */
  className?: string;
};

/**
 * Initials on a pale tint: the default mark of a workspace, a project or an object that has no picture. It names
 * the product's own thing instead of a black square with a letter.
 */
export function IdentityTile({ name, size, tone, className }: IdentityTileProps) {
  return (
    <span data-kit="IdentityTile" role="img" aria-label={name} className={cx(tile({ size }), toneClass[tone ?? toneFor(name)], className)}>
      <span aria-hidden="true">{initials(name)}</span>
    </span>
  );
}
