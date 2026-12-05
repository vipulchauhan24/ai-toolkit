import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { ChevronLeft, ChevronRight, Ellipsis, iconProps } from "../lib/icons";
import { ring } from "../lib/styles";
import { Button } from "../basic/Button";
import { Menu } from "../basic/Menu";

// Written for React 19 and Tailwind CSS 4.3. No client code of its own: it works in a server component.

export type Crumb = { label: string; href?: string };

export type BreadcrumbsProps = {
  /** From the top of the product to the current page. The last one is the page the person is on. */
  items: Crumb[];
  /** The most levels shown. Above it the middle ones go behind a menu. At least 3. */
  max?: number;
  /** Names the trail for screen readers. */
  label?: string;
  /** Layout only. */
  className?: string;
};

const link = cx("inline-flex min-w-0 items-center gap-1 rounded-chip text-text-muted transition-colors duration-(--motion-duration-color) ease-hover hover:text-text hover:underline pointer-coarse:min-h-11", ring);

function Level({ crumb, last, children }: { crumb: Crumb; last: boolean; children?: ReactNode }) {
  return (
    <li className={cx("flex items-center gap-1", last ? "min-w-0" : "flex-none")}>
      {last || !crumb.href ? (
        <span aria-current={last ? "page" : undefined} className={cx("truncate", last && "font-medium text-text")}>
          {crumb.label}
        </span>
      ) : (
        <a href={crumb.href} className={link}>
          {crumb.label}
        </a>
      )}
      {last ? null : <ChevronRight {...iconProps} className="flex-none text-text-faint" />}
      {children}
    </li>
  );
}

/**
 * Where the person is: each level above the page as a link, the page itself last. A long trail keeps the first level and
 * the last ones and puts the rest behind a menu. On a phone only the way back shows.
 */
export function Breadcrumbs({ items, max = 4, label = "Breadcrumb", className }: BreadcrumbsProps) {
  const limit = Math.max(3, max);
  const long = items.length > limit;
  const keep = limit - 2;
  const hidden = long ? items.slice(1, items.length - keep) : [];
  const parent = items.length > 1 ? items[items.length - 2] : undefined;
  const shown = long ? [items[0]!, ...items.slice(items.length - keep)] : items;
  return (
    <nav data-kit="Breadcrumbs" aria-label={label} className={cx("min-w-0 text-body", className)}>
      {parent ? (
        <a href={parent.href} className={cx(link, "tablet:hidden")}>
          <ChevronLeft {...iconProps} className="flex-none" />
          <span className="truncate">{parent.label}</span>
        </a>
      ) : null}
      <ol className={cx("min-w-0 items-center gap-1 text-text-muted", parent ? "hidden tablet:flex" : "flex")}>
        {shown.map((crumb, i) => (
          <Level key={`${crumb.label}-${i}`} crumb={crumb} last={i === shown.length - 1}>
            {long && i === 0 ? (
              <>
                <Menu
                  align="start"
                  entries={hidden.map((c) => ({ label: c.label, href: c.href }))}
                  trigger={
                    <Button iconOnly size="sm" variant="ghost" aria-label="Show the levels in between">
                      <Ellipsis {...iconProps} />
                    </Button>
                  }
                />
                <ChevronRight {...iconProps} className="flex-none text-text-faint" />
              </>
            ) : null}
          </Level>
        ))}
      </ol>
    </nav>
  );
}
