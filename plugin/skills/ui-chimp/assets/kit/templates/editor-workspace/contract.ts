import type { TreeNode } from "../../components/data/TreeView";
import type { ScreenState } from "../screen-state";

// An editor: the things a person can open, the one open, and its settings. `EditorCopy` holds the screen's words,
// which show at once; `EditorData` holds what loads. Rename the fields to the product's own when the screen is
// built; keep the shape: a list to pick from, a document, its properties.

export type EditorCopy = {
  /** The screen's title while nothing is open, and in the first run: "Email templates". */
  title: string;
  panes: { list: string; document: string; settings: string };
  fields: { subject: string; body: string; insert: string; send: string; days: string; attach: string };
  sections: { sending: string; history: string };
  history: { edited: string; id: string };
  status: { live: string; draft: string; unsaved: string };
  save: string;
  create: string;
  /** What a person loses by leaving with changes: "Your changes to this template will be lost." */
  leave: string;
  /** The first-run empty state: nothing made yet. */
  empty: { title: string; description: string };
};

export type EditorDocument = {
  id: string;
  /** The document's name, the page title: "First reminder". */
  name: string;
  /** "draft" while it has never been published; "live" once it is in use. */
  status: "draft" | "live";
  subject: string;
  body: string;
  /** The words a person can insert, such as {customer_name}. */
  placeholders: { token: string; label: string }[];
  settings: {
    /** When it is sent, one of `sendOptions`. */
    sendWhen: string;
    /** Days before or after the due date. */
    days: number;
    attachPdf: boolean;
  };
  /** "Edited by Aiko Tanaka, 2 h ago". */
  edited: string;
};

export type EditorData = {
  /** The list to pick from: folders and documents. */
  tree: TreeNode[];
  /** Folders open at first. */
  expanded: string[];
  document: EditorDocument | null;
  sendOptions: { value: string; label: string }[];
};

export type EditorState = ScreenState<EditorData>;
