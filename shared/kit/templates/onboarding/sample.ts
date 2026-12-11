import type { Samples } from "../screen-state";
import type { OnboardingCopy, OnboardingData, OnboardingStep } from "./contract";

// Sample words and data for each state. The copy and data contract stages replace them with the product's own.

export const onboardingCopy: OnboardingCopy = {
  title: "Set up Northwind",
  description: "Four steps, about ten minutes. You can leave and come back.",
  progress: "{done} of {total} done",
  steps: "Setup steps",
  help: { title: "Need a hand?", description: "Book a 20-minute call and we set it up with you.", link: "Read the setup guide", href: "#guide" },
  finished: { title: "You are set up", description: "Everything is in place to send your first invoice.", action: "Create an invoice", href: "#new-invoice" },
};

const steps: OnboardingStep[] = [
  { id: "business", title: "Add your business details", description: "Your legal name, address and tax number appear on every invoice.", status: "done", meta: "Done today" },
  { id: "bank", title: "Connect a bank account", description: "Payments land here. We check it with a small test deposit.", status: "done", meta: "Done today" },
  { id: "brand", title: "Add your logo and colours", description: "Invoices and emails carry your brand.", status: "current", action: "Add your logo", href: "#brand", meta: "2 min" },
  { id: "invoice", title: "Send your first invoice", description: "Send one to yourself to see what customers get.", status: "upcoming", meta: "3 min" },
];

export const onboardingSamples: Samples<OnboardingData> = {
  filled: { status: "ready", data: { steps } },
  empty: { status: "ready", data: { steps: steps.map((s, i) => ({ ...s, status: i === 0 ? "current" : "upcoming", action: i === 0 ? "Add business details" : undefined, href: i === 0 ? "#business" : undefined, meta: s.id === "business" ? "3 min" : s.id === "bank" ? "4 min" : s.meta })) } },
  loading: { status: "loading" },
  error: { status: "error", message: "Your setup steps could not be loaded.", lastGood: "Check your connection, then try again." },
};
