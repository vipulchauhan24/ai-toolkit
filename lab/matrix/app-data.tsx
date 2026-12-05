import { FileText, House, iconProps, Inbox, LayoutGrid, Settings, Users } from "@kit/components/lib/icons";
import type { NavGroup, NavItem } from "@kit/components/structure/Sidebar";

// The product the structure pages draw: an invoicing app. The same names are used on every page, so a finding on one
// page is comparable to the same part on another.

export const groups: NavGroup[] = [
  {
    items: [
      { href: "#overview", label: "Overview", icon: <House {...iconProps} />, current: true },
      { href: "#invoices", label: "Invoices", icon: <FileText {...iconProps} /> },
      { href: "#requests", label: "Requests", icon: <Inbox {...iconProps} />, count: 5 },
      { href: "#customers", label: "Customers", icon: <Users {...iconProps} /> },
    ],
  },
  {
    label: "Reports",
    collapsible: true,
    items: [
      { href: "#revenue", label: "Revenue", icon: <LayoutGrid {...iconProps} /> },
      { href: "#taxes", label: "Taxes", icon: <FileText {...iconProps} /> },
    ],
  },
];

/** Five destinations at most, each with an icon: the most a rail can hold. */
export const railGroups: NavGroup[] = [
  {
    items: [
      { href: "#overview", label: "Overview", icon: <House {...iconProps} />, current: true },
      { href: "#invoices", label: "Invoices", icon: <FileText {...iconProps} /> },
      { href: "#customers", label: "Customers", icon: <Users {...iconProps} /> },
    ],
  },
  { items: [{ href: "#revenue", label: "Revenue", icon: <LayoutGrid {...iconProps} /> }] },
];

export const utilities: NavItem[] = [{ href: "#settings", label: "Settings", icon: <Settings {...iconProps} /> }];

export const workspaces = [
  { id: "ledgerline", name: "Ledgerline" },
  { id: "northwind", name: "Northwind Studio" },
  { id: "harbour", name: "Harbour Row" },
];

export const person = { name: "Ada Okafor", email: "ada@ledgerline.example" };
