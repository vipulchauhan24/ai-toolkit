import type { ScreenState } from "../screen-state";

// The auth screens: sign in, sign up, reset a password, enter a two-step code. Each has its own words (`…Copy`, shown at
// once, the product's name among them) and data (`…Data`). Their states: filled is a form with what is remembered,
// empty a blank one, loading a submit on its way, error a submit that failed, said at the top of the card.

export type Provider = { id: string; name: string; /** The path of its mark, fetched by icons.mjs. */ mark?: string };

export type SignInCopy = {
  product: string;
  title: string;
  email: string;
  password: string;
  forgot: string;
  submit: string;
  /** Before the providers: "or". */
  or: string;
  /** May hold {provider}: "Continue with {provider}". */
  continueWith: string;
  noAccount: string;
  signUp: string;
};
export type SignInData = { email: string; providers: Provider[] };
export type SignInState = ScreenState<SignInData>;

export type SignUpCopy = {
  product: string;
  title: string;
  description: string;
  /** May hold {workspace} and {inviter}: "{inviter} invited you to {workspace}". */
  invited: string;
  name: string;
  email: string;
  password: string;
  passwordHelp: string;
  terms: string;
  termsLink: string;
  termsHref: string;
  submit: string;
  or: string;
  continueWith: string;
  haveAccount: string;
  signIn: string;
};
export type SignUpData = { providers: Provider[]; invite: { workspace: string; inviter: string; email: string } | null };
export type SignUpState = ScreenState<SignUpData>;

export type ResetCopy = {
  product: string;
  title: string;
  description: string;
  email: string;
  submit: string;
  sentTitle: string;
  /** May hold {email}: "We sent a link to {email}". */
  sent: string;
  resend: string;
  back: string;
};
export type ResetData = { email: string; sent: boolean };
export type ResetState = ScreenState<ResetData>;

export type TwoStepCopy = {
  product: string;
  title: string;
  /** For an authenticator app, and for a text message, which may hold {phone}. */
  app: string;
  sms: string;
  code: string;
  submit: string;
  trust: string;
  backup: string;
  back: string;
};
export type TwoStepData = { method: "app" | "sms"; phone?: string };
export type TwoStepState = ScreenState<TwoStepData>;
