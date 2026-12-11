import type { SettingsArea } from "@kit/templates/settings/SettingsLayout";

// The settings areas of the sample product, in the order its settings menu lists them.
export const settingsAreas: SettingsArea[] = [
  { id: "general", label: "General", href: "/templates/settings-general" },
  { id: "members", label: "Members", href: "/templates/settings-members" },
  { id: "billing", label: "Billing", href: "/templates/settings-billing" },
  { id: "api-keys", label: "API keys", href: "/templates/settings-api-keys" },
  { id: "integrations", label: "Integrations", href: "/templates/settings-integrations" },
  { id: "notifications", label: "Notifications", href: "/templates/settings-notifications" },
  { id: "danger-zone", label: "Danger zone", href: "/templates/settings-danger-zone" },
];
