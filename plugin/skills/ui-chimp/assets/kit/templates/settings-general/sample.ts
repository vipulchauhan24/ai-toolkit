import type { Samples } from "../screen-state";
import type { GeneralCopy, GeneralData } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const generalCopy: GeneralCopy = {
  title: "General",
  description: "Your workspace and your own account",
  workspace: {
    title: "Workspace",
    description: "The name your team and your customers see on invoices and emails.",
    name: "Workspace name",
    url: "Workspace address",
    urlPrefix: "app.northwind.test/",
    urlHelp: "Letters, numbers and dashes. Old links keep working for 30 days after a change.",
  },
  profile: { title: "Profile", description: "How you appear to your team.", name: "Your name", email: "Email", emailHelp: "We send a link to the new address before the change takes effect." },
  preferences: { title: "Preferences", description: "How dates and times show for you. Your team keeps its own.", timezone: "Time zone", dateFormat: "Date format", choose: "Choose a time zone" },
  save: "Save changes",
  saved: "Saved",
};

const filled: GeneralData = {
  workspace: { name: "Northwind Freight", slug: "northwind-freight" },
  profile: { name: "Imani Okafor", email: "imani@northwind-freight.test" },
  preferences: { timezone: "Europe/Amsterdam", dateFormat: "dmy" },
  timezones: [
    { value: "Europe/London", label: "London (GMT)" },
    { value: "Europe/Amsterdam", label: "Amsterdam (CET)" },
    { value: "America/New_York", label: "New York (EST)" },
    { value: "Asia/Singapore", label: "Singapore (SGT)" },
  ],
  dateFormats: [
    { value: "dmy", label: "31/12/2026" },
    { value: "mdy", label: "12/31/2026" },
    { value: "iso", label: "2026-12-31" },
  ],
};

export const generalSamples: Samples<GeneralData> = {
  filled: { status: "ready", data: filled },
  // a new workspace: no name chosen yet and no time zone set
  empty: { status: "ready", data: { ...filled, workspace: { name: "", slug: "" }, profile: { name: "", email: "imani@northwind-freight.test" }, preferences: { timezone: null, dateFormat: "iso" } } },
  loading: { status: "loading" },
  error: { status: "error", message: "Your settings could not be loaded.", lastGood: "Check your connection, then try again." },
};
