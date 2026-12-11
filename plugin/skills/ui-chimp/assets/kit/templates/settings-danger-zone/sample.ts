import type { Samples } from "../screen-state";
import type { DangerCopy, DangerData } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const dangerCopy: DangerCopy = {
  title: "Danger zone",
  description: "Changes here affect everyone in the workspace.",
  export: { title: "Export everything", description: "A ZIP of every invoice as a PDF, and your customers and payments as CSV files.", action: "Export workspace data", last: "Last export", never: "Never exported" },
  transfer: {
    title: "Transfer ownership",
    description: "The new owner controls billing and can delete the workspace. You become an admin.",
    label: "New owner",
    placeholder: "Choose a member",
    action: "Transfer ownership",
    needsMember: "Invite a member first: only a member can become the owner.",
    confirm: { title: "Transfer {workspace} to {member}?", description: "You become an admin and can no longer change billing or delete the workspace.", action: "Transfer ownership" },
  },
  remove: {
    title: "Delete workspace",
    description: "Deletes every invoice, customer and payment record, for everyone, after 30 days. Export first if you need them.",
    action: "Delete workspace",
    workspace: "Workspace",
    confirm: { title: "Delete {workspace}?", description: "Everyone loses access at once and every record is deleted after 30 days. This cannot be undone after that.", action: "Delete workspace" },
  },
};

const filled: DangerData = {
  workspace: "Northwind Freight",
  members: [
    { value: "m2", label: "Tomás Ferreira" },
    { value: "m3", label: "Aiko Tanaka" },
    { value: "m4", label: "Priya Raman" },
  ],
  lastExport: "3 December 2026",
};

export const dangerSamples: Samples<DangerData> = {
  filled: { status: "ready", data: filled },
  // a workspace of one: nobody to hand it to, nothing exported
  empty: { status: "ready", data: { ...filled, members: [], lastExport: null } },
  loading: { status: "loading" },
  error: { status: "error", message: "These settings could not be loaded.", lastGood: "Check your connection, then try again." },
};
