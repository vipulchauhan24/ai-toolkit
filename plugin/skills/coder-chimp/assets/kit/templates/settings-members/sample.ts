import type { Samples } from "../screen-state";
import type { MembersCopy, MembersData } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const membersCopy: MembersCopy = {
  title: "Members",
  invite: "Invite members",
  seats: { title: "Seats", description: "Each member and each open invite takes a seat.", label: "Seats used", upgrade: "Add seats" },
  members: { title: "People", description: "Change a role or remove someone. Invites expire after 7 days.", alone: "You are the only member. Invite your team to send and track invoices together." },
  roles: { title: "Roles", description: "What each role may do in this workspace." },
  dialog: {
    title: "Invite members",
    description: "They get an email with a link that works for 7 days.",
    emails: "Email addresses",
    emailsHelp: "One address per line, or separated by commas.",
    role: "Role",
    send: "Send invites",
    cancel: "Cancel",
  },
  remove: { title: "Remove {name}?", description: "They lose access to the workspace at once. Invoices they made stay.", confirm: "Remove member" },
};

const roles = [
  { value: "owner", label: "Owner", description: "Everything, including billing and deleting the workspace." },
  { value: "admin", label: "Admin", description: "Everything except billing and deleting the workspace." },
  { value: "member", label: "Member", description: "Create, send and edit invoices and customers." },
  { value: "viewer", label: "Viewer", description: "See invoices and reports; change nothing." },
];

const filled: MembersData = {
  seats: { used: 5, limit: 10 },
  roles,
  defaultRole: "member",
  members: [
    { id: "m1", name: "Imani Okafor", email: "imani@northwind-freight.test", role: "owner", you: true, meta: "Last active today" },
    { id: "m2", name: "Tomás Ferreira", email: "tomas@northwind-freight.test", role: "admin", meta: "Last active yesterday" },
    { id: "m3", name: "Aiko Tanaka", email: "aiko@northwind-freight.test", role: "member", meta: "Last active 3 days ago" },
    { id: "m4", name: "Priya Raman", email: "priya@northwind-freight.test", role: "viewer", meta: "Last active last week" },
    { id: "i1", name: "lars@northwind-freight.test", email: "lars@northwind-freight.test", role: "member", invited: true, meta: "Invited 2 days ago" },
  ],
};

export const membersSamples: Samples<MembersData> = {
  filled: { status: "ready", data: filled },
  empty: { status: "ready", data: { ...filled, seats: { used: 1, limit: 10 }, members: filled.members.slice(0, 1) } },
  loading: { status: "loading" },
  error: { status: "error", message: "The members could not be loaded.", lastGood: "Check your connection, then try again." },
};
