import type { ScreenState } from "../screen-state";

// Onboarding: the steps to set the product up, how far along a person is, and the one thing to do next.
// `OnboardingCopy` holds the words, shown at once; `OnboardingData` holds what loads.

export type OnboardingCopy = {
  title: string;
  description: string;
  /** May hold {done} and {total}: "{done} of {total} done". */
  progress: string;
  steps: string;
  help: { title: string; description: string; link: string; href: string };
  finished: { title: string; description: string; action: string; href: string };
};

export type OnboardingStep = {
  id: string;
  title: string;
  description: string;
  status: "done" | "current" | "upcoming";
  /** The words of the current step's button: "Connect a bank account". */
  action?: string;
  href?: string;
  /** How long it takes, or when it was done: "2 min", "Done today". */
  meta?: string;
};

export type OnboardingData = { steps: OnboardingStep[] };

export type OnboardingState = ScreenState<OnboardingData>;
