import type { ScreenState } from "../screen-state";

// The danger zone: exporting everything, handing the workspace to someone else, and deleting it. Each says what
// follows in words and asks before it acts. `DangerCopy` holds the words, shown at once; `DangerData` holds what loads.

export type DangerCopy = {
  title: string;
  description: string;
  export: { title: string; description: string; action: string; last: string; never: string };
  transfer: { title: string; description: string; label: string; placeholder: string; action: string; needsMember: string; confirm: { title: string; description: string; action: string } };
  /** Confirm titles may hold {workspace} and {member}: "Delete {workspace}?". */
  remove: { title: string; description: string; action: string; workspace: string; confirm: { title: string; description: string; action: string } };
};

export type DangerData = {
  /** The workspace's name, which the questions name. */
  workspace: string;
  /** The members who may become the owner. */
  members: { value: string; label: string }[];
  /** When everything was last exported: "3 December 2026", or null. */
  lastExport: string | null;
};

export type DangerState = ScreenState<DangerData>;
