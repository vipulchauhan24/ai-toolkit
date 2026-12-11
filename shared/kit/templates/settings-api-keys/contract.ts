import type { ScreenState } from "../screen-state";

// API key settings: the keys that exist (never their secrets), creating one (its secret shown once), and revoking one.
// `ApiKeysCopy` holds the words, shown at once; `ApiKeysData` holds what loads.

export type ApiKeysCopy = {
  title: string;
  description: string;
  create: string;
  keys: { title: string; description: string; headers: { name: string; key: string; created: string; used: string }; never: string; revoke: string; empty: { title: string; description: string } };
  dialog: { title: string; description: string; name: string; nameHelp: string; create: string; cancel: string; shownOnce: string; secret: string; copy: string; done: string };
  /** The title may hold {name}: "Revoke {name}?". */
  revoke: { title: string; description: string; confirm: string };
  docs: { title: string; description: string; base: string; link: string; href: string };
};

export type ApiKey = {
  id: string;
  name: string;
  /** The start and end of the key, never the whole secret: "sk_live_…a91f". */
  hint: string;
  /** ISO dates. */
  created: string;
  lastUsed: string | null;
};

export type ApiKeysData = { keys: ApiKey[]; baseUrl: string };

export type ApiKeysState = ScreenState<ApiKeysData>;
