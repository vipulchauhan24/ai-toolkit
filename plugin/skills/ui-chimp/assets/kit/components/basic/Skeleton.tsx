import { cx } from "../lib/cx";
import { variants } from "../lib/variants";

// Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.

const skeleton = variants({
  base: "block flex-none bg-surface-active",
  variants: {
    // each shape is the real size of what it stands for, so nothing shifts when the data lands
    shape: {
      line: "h-4 rounded-chip",
      figure: "h-8 rounded-chip",
      row: "h-(--row-h) rounded-chip",
      block: "h-24 rounded-panel",
      circle: "size-8 rounded-full",
    },
    width: { full: "w-full", "three-quarters": "w-3/4", half: "w-1/2", third: "w-1/3", auto: "" },
  },
  defaults: { shape: "line", width: "full" },
});

export type SkeletonProps = {
  shape?: "line" | "figure" | "row" | "block" | "circle";
  width?: "full" | "three-quarters" | "half" | "third" | "auto";
  /** Layout only. */
  className?: string;
};

/**
 * A flat grey bar where a value will be, at its real size. No shimmer. Labels and headers show at once; only the
 * values wait. Put aria-busy on the region that is loading.
 */
export function Skeleton({ shape, width, className }: SkeletonProps) {
  return <span data-kit="Skeleton" aria-hidden="true" className={cx(skeleton({ shape, width }), className)} />;
}

const spinnerSize = { sm: "size-4", md: "size-5", lg: "size-8" } as const;

/** A spinner for a wait with no known size. Use a skeleton when you know the shape of what is coming. */
export function Spinner({ size = "md", label = "Loading", className }: { size?: keyof typeof spinnerSize; label?: string; className?: string }) {
  return (
    <span data-kit="Spinner" role="status" className={cx("inline-flex text-text-muted", className)}>
      <svg className={cx(spinnerSize[size], "animate-spin motion-reduce:animate-none")} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
        <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}
