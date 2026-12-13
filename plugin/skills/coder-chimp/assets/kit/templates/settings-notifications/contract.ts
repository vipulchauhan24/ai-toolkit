import type { ScreenState } from "../screen-state";

// Notification settings: for each channel, which events reach the person. Each switch saves itself.
// `NotificationsCopy` holds the words, shown at once; `NotificationsData` holds what loads.

export type NotificationsCopy = {
  title: string;
  description: string;
  saved: string;
  /** The channels, one section each: email, in the app. */
  channels: { id: string; title: string; description: string }[];
  /** The events a person can be told about, one switch each. */
  events: { id: string; label: string; description: string }[];
  /** Said when every switch of a channel is off. */
  allOff: string;
};

export type NotificationsData = {
  /** prefs[channel][event] is on or off. */
  prefs: Record<string, Record<string, boolean>>;
  /** Where email goes, said under the email channel. */
  email: string;
};

export type NotificationsState = ScreenState<NotificationsData>;
