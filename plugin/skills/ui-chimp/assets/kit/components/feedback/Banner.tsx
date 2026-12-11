import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { CircleX, iconProps, Info, TriangleAlert } from "../lib/icons";

// Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.

export type BannerProps = {
  /** Why the whole product is limited right now. Each kind has a default message; `children` replaces it. */
  kind: "offline" | "read-only" | "trial-ended" | "maintenance";
  children?: ReactNode;
  /** The way out: "Upgrade plan", "Reload". Offline has none: the banner goes when the connection comes back. */
  action?: ReactNode;
  /** Layout only. */
  className?: string;
};

const words = {
  offline: "You are offline. Changes are saved on this device and sent when you reconnect.",
  "read-only": "This workspace is read only. You can view everything but not change it.",
  "trial-ended": "Your trial has ended. Your data is kept for 30 days; choose a plan to keep working.",
  maintenance: "Scheduled maintenance is under way. Saving is paused until it ends.",
} as const;

const tone = { offline: "bg-surface-active text-text", "read-only": "bg-info-soft text-info-soft-text", "trial-ended": "bg-warning-soft text-warning-soft-text", maintenance: "bg-warning-soft text-warning-soft-text" } as const;
const icon = { offline: CircleX, "read-only": Info, "trial-ended": TriangleAlert, maintenance: TriangleAlert } as const;

/** A full-width strip above the app shell while the whole product is limited: offline, read only, trial ended. Not dismissible. */
export function Banner({ kind, children, action, className }: BannerProps) {
  const Icon = icon[kind];
  return (
    <div
      data-kit="Banner"
      data-kind={kind}
      role={kind === "offline" ? "alert" : "status"}
      className={cx("flex min-h-(--control-h-lg) w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-border px-4 py-1.5 text-center text-body", tone[kind], className)}
    >
      <Icon {...iconProps} className="flex-none" />
      <p className="m-0">{children ?? words[kind]}</p>
      {action ? <span className="flex items-center">{action}</span> : null}
    </div>
  );
}
