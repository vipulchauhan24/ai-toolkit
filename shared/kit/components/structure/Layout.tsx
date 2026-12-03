import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { cx } from "../lib/cx";

// Written for React 19 and Tailwind CSS 4.3. Pure layout: no state, no client code.
//
// These four parts are the only ones that set the width of a block and the space between components. A kit
// component never sets its own outer margin; a screen composes the parts below.

type Polymorphic<T extends ElementType> = {
  as?: T;
  children?: ReactNode;
  /** Layout only: a margin, a grid placement. Never colour, type or padding. */
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children" | "className">;

const containerWidth = {
  form: "max-w-form",
  reading: "max-w-reading",
  page: "max-w-page",
  full: "",
} as const;

/**
 * Centres a column and gives it the canvas gutter. `form` is one column of fields (624px), `reading` a settings or
 * detail view (864px), `page` a data page (1208px), `full` fills the canvas.
 */
export function Container<T extends ElementType = "div">({ as, size = "page", className, ...rest }: Polymorphic<T> & { size?: keyof typeof containerWidth }) {
  const Tag: ElementType = as ?? "div";
  return <Tag data-kit="Container" className={cx("mx-auto w-full px-(--page-pad)", containerWidth[size], className)} {...rest} />;
}

const stackGap = {
  sm: "gap-2",
  md: "gap-4",
  panel: "gap-(--gap)",
  section: "gap-(--section-gap)",
} as const;

/** A vertical run. `sm` is 8px, `md` 16px (fields in a form), `panel` the density gap, `section` the density section gap. */
export function Stack<T extends ElementType = "div">({ as, gap = "panel", className, ...rest }: Polymorphic<T> & { gap?: keyof typeof stackGap }) {
  const Tag: ElementType = as ?? "div";
  return <Tag data-kit="Stack" className={cx("flex min-w-0 flex-col", stackGap[gap], className)} {...rest} />;
}

const clusterJustify = { start: "justify-start", between: "justify-between", end: "justify-end" } as const;
const clusterAlign = { center: "items-center", start: "items-start", end: "items-end", baseline: "items-baseline" } as const;

/** A horizontal run that wraps. Use it for a row of buttons, a title row, a set of filters. */
export function Cluster<T extends ElementType = "div">({
  as,
  gap = "sm",
  justify = "start",
  align = "center",
  className,
  ...rest
}: Polymorphic<T> & { gap?: keyof typeof stackGap; justify?: keyof typeof clusterJustify; align?: keyof typeof clusterAlign }) {
  const Tag: ElementType = as ?? "div";
  return <Tag data-kit="Cluster" className={cx("flex min-w-0 flex-wrap", stackGap[gap], clusterJustify[justify], clusterAlign[align], className)} {...rest} />;
}

// The column count follows the number of items, not the screen: four KPIs get four columns, never three.
const gridColumns = {
  1: "grid-cols-1",
  2: "grid-cols-1 tablet:grid-cols-2",
  3: "grid-cols-1 tablet:grid-cols-3",
  4: "grid-cols-2 desktop:grid-cols-4",
  6: "grid-cols-2 tablet:grid-cols-3 desktop:grid-cols-6",
} as const;

/** A grid with one gap in both directions. It folds on a phone (see the recipe for each count). */
export function Grid<T extends ElementType = "div">({ as, columns = 3, className, ...rest }: Polymorphic<T> & { columns?: keyof typeof gridColumns }) {
  const Tag: ElementType = as ?? "div";
  return <Tag data-kit="Grid" className={cx("grid min-w-0 gap-(--gap)", gridColumns[columns], className)} {...rest} />;
}
