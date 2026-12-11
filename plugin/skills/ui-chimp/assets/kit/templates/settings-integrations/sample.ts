import type { Samples } from "../screen-state";
import type { Integration, IntegrationsCopy, IntegrationsData } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const integrationsCopy: IntegrationsCopy = {
  title: "Integrations",
  description: "Connect the tools your team already uses.",
  connected: { title: "Connected", description: "These send and receive data now.", none: "Nothing is connected yet. Connect a tool below." },
  available: { title: "Available", description: "Connecting asks you to sign in to the other product." },
  disconnect: { title: "Disconnect {name}?", description: "It stops sending and receiving data at once. Settings are kept if you connect it again.", confirm: "Disconnect {name}" },
};

const all: Integration[] = [
  { id: "slack", name: "Slack", description: "Post a message to a channel when an invoice is paid.", status: "connected", detail: "Connected as #finance" },
  { id: "quickbooks", name: "QuickBooks", description: "Copy paid invoices to your books every night.", status: "error", detail: "The access token expired on 3 Dec. Reconnect to resume syncing." },
  { id: "google-drive", name: "Google Drive", description: "Save a PDF of every invoice to a folder.", status: "available" },
  { id: "zapier", name: "Zapier", description: "Start a Zap when an invoice changes status.", status: "available" },
  { id: "hubspot", name: "HubSpot", description: "Keep customers in step with your CRM.", status: "available" },
];

export const integrationsSamples: Samples<IntegrationsData> = {
  filled: { status: "ready", data: { integrations: all } },
  empty: { status: "ready", data: { integrations: all.map((i) => ({ ...i, status: "available" as const, detail: undefined })) } },
  loading: { status: "loading" },
  error: { status: "error", message: "The integrations could not be loaded.", lastGood: "Check your connection, then try again." },
};
