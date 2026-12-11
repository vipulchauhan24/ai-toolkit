import type { Samples } from "../screen-state";
import type { NotificationsInboxCopy, NotificationsInboxData } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const inboxCopy: NotificationsInboxCopy = {
  title: "Notifications",
  description: "Payments, mentions and what needs you",
  markAll: "Mark all as read",
  filters: { all: "All", unread: "Unread", mentions: "Mentions" },
  unread: "New",
  markRead: "Mark as read",
  empty: { title: "Nothing new", description: "Payments, mentions and late invoices show here as they happen." },
  noneUnread: "Everything here is read.",
};

const filled: NotificationsInboxData = {
  items: [
    { id: "n1", actor: "Tomás Ferreira", action: "mentioned you on", object: { label: "INV-4820", href: "#inv-4820" }, detail: "Can you confirm the PO number before I resend this?", time: "11:32 AM", day: "Today", unread: true, mention: true },
    { id: "n2", action: "Payment received for", object: { label: "INV-4821", href: "#inv-4821" }, detail: "€420.00 from Northwind Freight, by card", time: "9:14 AM", day: "Today", unread: true },
    { id: "n3", action: "Became overdue:", object: { label: "INV-4819", href: "#inv-4819" }, detail: "€7,259.00 owed by Kestrel Labs", time: "8:00 AM", day: "Today", unread: false },
    { id: "n4", actor: "Aiko Tanaka", action: "assigned you", object: { label: "Orchard Dental Group", href: "#cus-orchard" }, time: "5:47 PM", day: "Yesterday", unread: false },
    { id: "n5", action: "Payment received for", object: { label: "INV-4795", href: "#inv-4795" }, detail: "€6,410.00 from Kestrel Labs, by bank transfer", time: "2:05 PM", day: "Yesterday", unread: false },
  ],
};

export const inboxSamples: Samples<NotificationsInboxData> = {
  filled: { status: "ready", data: filled },
  empty: { status: "ready", data: { items: [] } },
  loading: { status: "loading" },
  error: { status: "error", message: "Your notifications could not be loaded.", lastGood: "Check your connection, then try again." },
};
