import type { ReactNode } from "react";

/** A box with a height, for a part that fills its parent: a shell, a pane, a sidebar. */
export function Frame({ size = "tall", children }: { size?: "short" | "tall"; children: ReactNode }) {
  return <div className={`relative overflow-hidden rounded-panel border border-border ${size === "tall" ? "h-112" : "h-72"}`}>{children}</div>;
}
