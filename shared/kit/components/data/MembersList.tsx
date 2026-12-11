"use client";

import { Avatar } from "../basic/Avatar";
import { Badge } from "../basic/Badge";
import { Button } from "../basic/Button";
import { Menu, type MenuEntry } from "../basic/Menu";
import { Skeleton } from "../basic/Skeleton";
import { cx } from "../lib/cx";
import { ChevronDown, Ellipsis, iconProps } from "../lib/icons";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type Member = {
  /** A stable key: the person's or the invite's ID. */
  id: string;
  /** The person's name. For an invite not yet accepted, the email again. */
  name: string;
  email: string;
  src?: string;
  /** The role's value, one of `roles`. */
  role: string;
  /** The signed-in person: marked "You", and they cannot change their own role or remove themselves here. */
  you?: boolean;
  /** An invite that has not been accepted: marked "Invited", with resend and revoke in place of remove. */
  invited?: boolean;
  /** For an invite: "Sent 2 days ago". For a member: "Last active today". */
  meta?: string;
};

export type MembersListProps = {
  /** What the list is, for a screen reader: "Members of Northwind". */
  label: string;
  members: Member[];
  /** The roles a person can hold, in order of power, with a line on what each may do. */
  roles: { value: string; label: string; description?: string }[];
  /** Shows the role choice and the row actions. Without it, roles are read only. */
  canManage?: boolean;
  onRoleChange?: (id: string, role: string) => void;
  /** Remove a member or revoke an invite. Confirm first with ConfirmDialog: the screen owns that question. */
  onRemove?: (member: Member) => void;
  onResend?: (member: Member) => void;
  loading?: boolean;
  /** Layout only. */
  className?: string;
};

/** The people in a workspace and the invites out: who they are, their role, and what an admin can do to each. */
export function MembersList({ label, members, roles, canManage = false, onRoleChange, onRemove, onResend, loading = false, className }: MembersListProps) {
  const roleLabel = (value: string) => roles.find((r) => r.value === value)?.label ?? value;
  if (loading) {
    return (
      <ul data-kit="MembersList" aria-label={label} aria-busy="true" className={cx("m-0 flex list-none flex-col p-0", className)}>
        {Array.from({ length: 4 }, (_, i) => (
          <li key={i} className="flex min-h-16 items-center gap-3 border-b border-border-subtle last:border-b-0">
            <Skeleton shape="circle" width="auto" />
            <span className="flex flex-1 flex-col gap-2">
              <Skeleton width="third" />
              <Skeleton width="half" />
            </span>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul data-kit="MembersList" aria-label={label} className={cx("m-0 flex list-none flex-col p-0", className)}>
      {members.map((m) => {
        const actions: MenuEntry[] = m.invited
          ? [
              { label: "Resend invite", onSelect: () => onResend?.(m) },
              { type: "separator" },
              { label: "Revoke invite", tone: "danger", onSelect: () => onRemove?.(m) },
            ]
          : [{ label: "Remove from workspace", tone: "danger", onSelect: () => onRemove?.(m) }];
        const manageable = canManage && !m.you;
        return (
          <li key={m.id} className="flex min-h-16 items-center gap-3 border-b border-border-subtle py-2 last:border-b-0">
            <Avatar name={m.name} src={m.src} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate font-medium text-text">{m.invited ? m.email : m.name}</span>
                {m.you ? <Badge>You</Badge> : null}
                {m.invited ? <Badge tone="info">Invited</Badge> : null}
              </span>
              <span className="truncate text-meta text-text-muted">{m.invited ? m.meta : [m.email, m.meta].filter(Boolean).join(" · ")}</span>
            </span>
            <span className="flex flex-none items-center gap-1">
              {manageable && onRoleChange ? (
                <Menu
                  align="end"
                  trigger={
                    <Button size="sm" variant="ghost" aria-label={`Role of ${m.invited ? m.email : m.name}: ${roleLabel(m.role)}`}>
                      {roleLabel(m.role)}
                      <ChevronDown {...iconProps} />
                    </Button>
                  }
                  entries={[{ type: "radio-group", label: "Role", value: m.role, onValueChange: (v) => onRoleChange(m.id, v), items: roles.map((r) => ({ value: r.value, label: r.label })) }]}
                />
              ) : (
                <span className="px-3 text-body text-text-muted">{roleLabel(m.role)}</span>
              )}
              {manageable && (onRemove || onResend) ? (
                <Menu
                  align="end"
                  trigger={
                    <Button size="sm" variant="ghost" iconOnly aria-label={`More actions for ${m.invited ? m.email : m.name}`}>
                      <Ellipsis {...iconProps} />
                    </Button>
                  }
                  entries={actions}
                />
              ) : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
