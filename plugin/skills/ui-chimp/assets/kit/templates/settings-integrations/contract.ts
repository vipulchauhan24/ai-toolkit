import type { ScreenState } from "../screen-state";

// Integration settings: the products this one is connected to, and the ones it can connect to. `IntegrationsCopy` holds
// the words, shown at once; `IntegrationsData` holds what loads.

export type IntegrationsCopy = {
  title: string;
  description: string;
  connected: { title: string; description: string; none: string };
  available: { title: string; description: string };
  /** Both may hold {name}: "Disconnect {name}?". */
  disconnect: { title: string; description: string; confirm: string };
};

export type Integration = {
  id: string;
  name: string;
  /** What connecting it does here, in one line. */
  description: string;
  /** The path of its real mark, fetched by icons.mjs: "/icons/slack.svg". */
  mark?: string;
  status: "available" | "connecting" | "connected" | "error";
  detail?: string;
};

export type IntegrationsData = { integrations: Integration[] };

export type IntegrationsState = ScreenState<IntegrationsData>;
