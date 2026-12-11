import type { ReactNode } from "react";
import { IdentityTile } from "../../components/basic/IdentityTile";

// Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component. The frame the auth
// screens share: the product's mark and name, one centred card, and the way to the other screen under it. It is a
// whole page, outside the AppShell.

export type AuthLayoutProps = {
  /** The product's name, above the card. */
  product: string;
  /** The product's mark: an <img> of its logo. An identity tile with its initials without it. */
  mark?: ReactNode;
  /** The card's title, the page's h1: "Sign in to Northwind". */
  title: string;
  /** One grey line under the title. */
  description?: ReactNode;
  /** The form. */
  children: ReactNode;
  /** Under the card: the way to the other screen, "No account? Create one". */
  footer?: ReactNode;
};

export function AuthLayout({ product, mark, title, description, children, footer }: AuthLayoutProps) {
  return (
    <main data-kit="AuthLayout" className="flex min-h-dvh flex-col items-center justify-center bg-page px-4 py-12">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex items-center justify-center gap-2 text-lead font-semibold text-text">
          {mark ?? <IdentityTile name={product} size="sm" />}
          {product}
        </div>
        <section aria-label={title} className="flex flex-col gap-6 rounded-panel border border-border bg-surface p-6">
          <div className="flex flex-col gap-1">
            <h1 className="m-0 text-title font-semibold text-text">{title}</h1>
            {description ? <p className="m-0 text-body text-text-muted">{description}</p> : null}
          </div>
          {children}
        </section>
        {footer ? <p className="m-0 text-center text-body text-text-muted">{footer}</p> : null}
      </div>
    </main>
  );
}
