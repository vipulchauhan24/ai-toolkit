import type { Samples } from "../screen-state";
import type { EditorCopy, EditorData } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const editorCopy: EditorCopy = {
  title: "Email templates",
  panes: { list: "Templates", document: "Message", settings: "Settings" },
  fields: { subject: "Subject", body: "Body", insert: "Insert field", send: "Send", days: "Days", attach: "Attach the invoice PDF" },
  sections: { sending: "Sending", history: "History" },
  history: { edited: "Last edit", id: "ID" },
  status: { live: "Live", draft: "Draft", unsaved: "Unsaved changes" },
  save: "Save changes",
  create: "New template",
  leave: "Your changes to this template will be lost.",
  empty: { title: "No email templates yet", description: "Write the emails your customers get: reminders, receipts and refunds." },
};

const filled: EditorData = {
  tree: [
    {
      id: "reminders",
      name: "Reminders",
      children: [
        { id: "reminders/first", name: "First reminder" },
        { id: "reminders/second", name: "Second reminder" },
        { id: "reminders/final", name: "Final reminder", meta: "Draft" },
      ],
    },
    {
      id: "receipts",
      name: "Receipts",
      children: [
        { id: "receipts/paid", name: "Payment received" },
        { id: "receipts/refund", name: "Refund issued" },
      ],
    },
  ],
  expanded: ["reminders"],
  document: {
    id: "reminders/first",
    name: "First reminder",
    status: "live",
    subject: "Invoice {invoice_number} is due in 3 days",
    body: "Hello {customer_name},\n\nThis is a reminder that invoice {invoice_number} for {amount_due} is due on {due_date}.\n\nYou can pay it here: {payment_link}\n\nThank you,\n{company_name}",
    placeholders: [
      { token: "{customer_name}", label: "Customer name" },
      { token: "{invoice_number}", label: "Invoice number" },
      { token: "{amount_due}", label: "Amount due" },
      { token: "{due_date}", label: "Due date" },
      { token: "{payment_link}", label: "Payment link" },
    ],
    settings: { sendWhen: "before", days: 3, attachPdf: true },
    edited: "Edited by Aiko Tanaka, 2 h ago",
  },
  sendOptions: [
    { value: "before", label: "Before the due date" },
    { value: "on", label: "On the due date" },
    { value: "after", label: "After the due date" },
  ],
};

export const editorSamples: Samples<EditorData> = {
  filled: { status: "ready", data: filled },
  empty: { status: "ready", data: { ...filled, tree: [], expanded: [], document: null } },
  loading: { status: "loading" },
  error: { status: "error", message: "The email templates could not be loaded.", lastGood: "Check your connection, then try again." },
};
