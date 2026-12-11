import type { Samples } from "../screen-state";
import type { ApiKeysCopy, ApiKeysData } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const apiKeysCopy: ApiKeysCopy = {
  title: "API keys",
  description: "Keys let your own systems create and read invoices.",
  create: "Create key",
  keys: {
    title: "Keys",
    description: "A key acts with the full access of this workspace. Revoke one the moment it may have leaked.",
    headers: { name: "Name", key: "Key", created: "Created", used: "Last used" },
    never: "Never",
    revoke: "Revoke",
    empty: { title: "No API keys", description: "Create one to connect your own systems." },
  },
  dialog: {
    title: "Create an API key",
    description: "Name it after the system that will use it, so you know which to revoke.",
    name: "Key name",
    nameHelp: "For example: Warehouse sync",
    create: "Create key",
    cancel: "Cancel",
    shownOnce: "Copy the key now. It is shown only once; if you lose it, revoke it and create another.",
    secret: "Your new key",
    copy: "Copy API key",
    done: "Done",
  },
  revoke: { title: "Revoke {name}?", description: "Anything using it stops working at once. This cannot be undone.", confirm: "Revoke key" },
  docs: { title: "Using the API", description: "Send the key in the Authorization header of each request.", base: "Base URL", link: "Read the API reference", href: "#docs" },
};

const filled: ApiKeysData = {
  baseUrl: "https://api.northwind.test/v1",
  keys: [
    { id: "key_1", name: "Warehouse sync", hint: "sk_live_…a91f", created: "2026-03-14", lastUsed: "2026-12-11" },
    { id: "key_2", name: "Accounting export", hint: "sk_live_…7c20", created: "2026-06-02", lastUsed: "2026-12-10" },
    { id: "key_3", name: "Old reporting script", hint: "sk_live_…02be", created: "2025-11-20", lastUsed: null },
  ],
};

export const apiKeysSamples: Samples<ApiKeysData> = {
  filled: { status: "ready", data: filled },
  empty: { status: "ready", data: { ...filled, keys: [] } },
  loading: { status: "loading" },
  error: { status: "error", message: "The API keys could not be loaded.", lastGood: "Check your connection, then try again." },
};
