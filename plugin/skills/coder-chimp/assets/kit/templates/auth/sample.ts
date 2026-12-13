import type { Samples } from "../screen-state";
import type { ResetCopy, ResetData, SignInCopy, SignInData, SignUpCopy, SignUpData, TwoStepCopy, TwoStepData } from "./contract";

// Sample words and data for each screen and state. The copy and data contract stages replace them with the product's own.

const product = "Northwind";
const providers = [
  { id: "google", name: "Google" },
  { id: "microsoft", name: "Microsoft" },
];

export const signInCopy: SignInCopy = {
  product,
  title: "Sign in to Northwind",
  email: "Work email",
  password: "Password",
  forgot: "Forgot your password?",
  submit: "Sign in",
  or: "or",
  continueWith: "Continue with {provider}",
  noAccount: "No account yet?",
  signUp: "Create one",
};
export const signInSamples: Samples<SignInData> = {
  filled: { status: "ready", data: { email: "imani@northwind-freight.test", providers } },
  empty: { status: "ready", data: { email: "", providers: [] } },
  loading: { status: "loading" },
  error: { status: "error", message: "That email and password do not match. Check both, or reset your password." },
};

export const signUpCopy: SignUpCopy = {
  product,
  title: "Create your account",
  description: "Send your first invoice in a few minutes.",
  invited: "{inviter} invited you to {workspace}.",
  name: "Your name",
  email: "Work email",
  password: "Password",
  passwordHelp: "At least 12 characters.",
  terms: "By creating an account you agree to the",
  termsLink: "terms of service",
  termsHref: "#terms",
  submit: "Create account",
  or: "or",
  continueWith: "Continue with {provider}",
  haveAccount: "Already have an account?",
  signIn: "Sign in",
};
export const signUpSamples: Samples<SignUpData> = {
  filled: { status: "ready", data: { providers, invite: { workspace: "Northwind Freight", inviter: "Imani Okafor", email: "lars@northwind-freight.test" } } },
  empty: { status: "ready", data: { providers: [], invite: null } },
  loading: { status: "loading" },
  error: { status: "error", message: "An account with this email already exists. Sign in instead, or use another address." },
};

export const resetCopy: ResetCopy = {
  product,
  title: "Reset your password",
  description: "Enter your work email and we will send you a link to set a new password.",
  email: "Work email",
  submit: "Send reset link",
  sentTitle: "Check your email",
  sent: "We sent a link to {email}. It works for 30 minutes.",
  resend: "Send it again",
  back: "Back to sign in",
};
export const resetSamples: Samples<ResetData> = {
  filled: { status: "ready", data: { email: "imani@northwind-freight.test", sent: true } },
  empty: { status: "ready", data: { email: "", sent: false } },
  loading: { status: "loading" },
  error: { status: "error", message: "The link could not be sent. Try again in a minute." },
};

export const twoStepCopy: TwoStepCopy = {
  product,
  title: "Enter your code",
  app: "Open your authenticator app and enter the 6-digit code for Northwind.",
  sms: "We sent a 6-digit code to the phone ending {phone}.",
  code: "Verification code",
  submit: "Verify",
  trust: "Trust this browser for 30 days",
  backup: "Use a backup code",
  back: "Sign in as someone else",
};
export const twoStepSamples: Samples<TwoStepData> = {
  filled: { status: "ready", data: { method: "sms", phone: "42" } },
  empty: { status: "ready", data: { method: "app" } },
  loading: { status: "loading" },
  error: { status: "error", message: "That code is not right or has expired. Enter the newest code." },
};
