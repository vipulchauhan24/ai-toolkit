import type { ScreenState } from "../screen-state";

// Notifications: what happened that the person should know or act on, newest first, grouped by day, with unread marks.
// `NotificationsInboxCopy` holds the words, shown at once; `NotificationsInboxData` holds what loads.

export type NotificationsInboxCopy = {
  title: string;
  description: string;
  markAll: string;
  filters: { all: string; unread: string; mentions: string };
  unread: string;
  markRead: string;
  empty: { title: string; description: string };
  noneUnread: string;
};

export type NotificationItem = {
  id: string;
  /** Who did it, for a person's action; leave out for the product's own. */
  actor?: string;
  /** The sentence after the actor: "mentioned you on", "Payment received for". */
  action: string;
  object: { label: string; href: string };
  /** A comment or an amount, one line. */
  detail?: string;
  time: string;
  day: string;
  unread: boolean;
  mention?: boolean;
};

export type NotificationsInboxData = { items: NotificationItem[] };

export type NotificationsInboxState = ScreenState<NotificationsInboxData>;
