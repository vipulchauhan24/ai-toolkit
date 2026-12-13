import type { Samples } from "../screen-state";
import type { NotificationsCopy, NotificationsData } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const notificationsCopy: NotificationsCopy = {
  title: "Notifications",
  description: "Choose what reaches you. Each switch saves at once.",
  saved: "Saved",
  channels: [
    { id: "email", title: "Email", description: "Sent to your account's address." },
    { id: "app", title: "In the app", description: "Shown under the bell in the top bar." },
  ],
  events: [
    { id: "paid", label: "An invoice is paid", description: "Who paid, how much, and the invoice." },
    { id: "overdue", label: "An invoice becomes overdue", description: "The morning after its due date." },
    { id: "mention", label: "Someone mentions you", description: "In a note on an invoice or a customer." },
    { id: "weekly", label: "Weekly summary", description: "Mondays: paid, outstanding and overdue." },
  ],
  allOff: "Everything is off for this channel.",
};

const filled: NotificationsData = {
  email: "imani@northwind-freight.test",
  prefs: {
    email: { paid: true, overdue: true, mention: true, weekly: false },
    app: { paid: true, overdue: true, mention: true, weekly: false },
  },
};

export const notificationsSamples: Samples<NotificationsData> = {
  filled: { status: "ready", data: filled },
  empty: { status: "ready", data: { ...filled, prefs: { email: { paid: false, overdue: false, mention: false, weekly: false }, app: { paid: false, overdue: false, mention: false, weekly: false } } } },
  loading: { status: "loading" },
  error: { status: "error", message: "Your notification settings could not be loaded.", lastGood: "Check your connection, then try again." },
};
