"use client";

import type { ReactNode } from "react";
import { StatusPill } from "../basic/Badge";
import { Button } from "../basic/Button";
import { IdentityTile } from "../basic/IdentityTile";
import { Menu } from "../basic/Menu";
import { cx } from "../lib/cx";
import { Ellipsis, iconProps } from "../lib/icons";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type IntegrationRowProps = {
  /** The other product's name: "Slack". */
  name: string;
  /** What connecting it does here, in one line: "Post a message when an invoice is paid." */
  description: string;
  /** The product's real mark: the path of an SVG fetched by icons.mjs. Without it, an identity tile with its initials. */
  mark?: string;
  status: "available" | "connecting" | "connected" | "error";
  /** Who or what it is connected as, or what went wrong: "Connected as #finance", "The token expired on 3 Dec". */
  detail?: ReactNode;
  onConnect?: () => void;
  onConfigure?: () => void;
  /** Disconnect. Confirm first with ConfirmDialog, naming what stops working: the screen owns that question. */
  onDisconnect?: () => void;
  /** Layout only. */
  className?: string;
};

/** One product this one works with: its real mark, what it does, its state, and the one action that state needs. */
export function IntegrationRow({ name, description, mark, status, detail, onConnect, onConfigure, onDisconnect, className }: IntegrationRowProps) {
  return (
    <div data-kit="IntegrationRow" data-status={status} className={cx("flex min-h-18 flex-wrap items-center gap-x-4 gap-y-3 py-3", className)}>
      <span className="flex size-10 flex-none items-center justify-center rounded-control border border-border bg-surface">
        {mark ? <img src={mark} alt="" width={24} height={24} className="size-6 object-contain" /> : <IdentityTile name={name} size="sm" />}
      </span>
      <div className="flex min-w-48 flex-1 flex-col gap-0.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="font-medium text-text">{name}</span>
          {status === "connected" ? <StatusPill status="success">Connected</StatusPill> : null}
          {status === "error" ? <StatusPill status="error">Needs attention</StatusPill> : null}
        </div>
        <p className="m-0 text-body text-text-muted">{description}</p>
        {detail ? <p className={cx("m-0 text-meta", status === "error" ? "text-error" : "text-text-muted")}>{detail}</p> : null}
      </div>
      <div className="flex flex-none items-center gap-2">
        {status === "available" || status === "connecting" ? (
          <Button size="sm" onClick={onConnect} loading={status === "connecting"}>
            Connect
          </Button>
        ) : null}
        {status === "error" ? (
          <Button size="sm" onClick={onConnect}>
            Reconnect
          </Button>
        ) : null}
        {status === "connected" && onConfigure ? (
          <Button size="sm" onClick={onConfigure}>
            Configure
          </Button>
        ) : null}
        {(status === "connected" || status === "error") && onDisconnect ? (
          <Menu
            align="end"
            trigger={
              <Button size="sm" variant="ghost" iconOnly aria-label={`More actions for ${name}`}>
                <Ellipsis {...iconProps} />
              </Button>
            }
            entries={[{ label: `Disconnect ${name}`, tone: "danger", onSelect: onDisconnect }]}
          />
        ) : null}
      </div>
    </div>
  );
}
