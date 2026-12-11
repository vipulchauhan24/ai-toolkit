import type { ScreenState } from "../screen-state";

// General settings: the workspace's name and address, the person's profile, and their preferences. `GeneralCopy` holds
// the words, shown at once; `GeneralData` holds what loads. Rename the fields to the product's own; keep one save per panel.

export type GeneralCopy = {
  title: string;
  description?: string;
  workspace: { title: string; description: string; name: string; url: string; urlPrefix: string; urlHelp: string };
  profile: { title: string; description: string; name: string; email: string; emailHelp: string };
  preferences: { title: string; description: string; timezone: string; dateFormat: string; choose: string };
  save: string;
  saved: string;
};

export type GeneralData = {
  workspace: { name: string; slug: string };
  profile: { name: string; email: string };
  preferences: { timezone: string | null; dateFormat: string };
  timezones: { value: string; label: string }[];
  dateFormats: { value: string; label: string }[];
};

export type GeneralState = ScreenState<GeneralData>;
