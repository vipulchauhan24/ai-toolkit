import type { Member } from "../../components/data/MembersList";
import type { ScreenState } from "../screen-state";

// Members settings: how many seats are used, who is in the workspace, the invites out, and what each role may do.
// `MembersCopy` holds the words, shown at once; `MembersData` holds what loads.

export type MembersCopy = {
  title: string;
  invite: string;
  seats: { title: string; description: string; label: string; upgrade: string };
  members: { title: string; description: string; alone: string };
  roles: { title: string; description: string };
  dialog: { title: string; description: string; emails: string; emailsHelp: string; role: string; send: string; cancel: string };
  /** The title may hold {name}: "Remove {name}?". */
  remove: { title: string; description: string; confirm: string };
};

export type MembersData = {
  seats: { used: number; limit: number | null };
  members: Member[];
  roles: { value: string; label: string; description: string }[];
  /** The role a new invite gets unless changed. */
  defaultRole: string;
};

export type MembersState = ScreenState<MembersData>;
