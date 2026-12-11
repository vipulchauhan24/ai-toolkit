# Sign in, sign up, reset, two-step code

`templates/auth/`: `AuthLayout.tsx` (the frame they share), `SignIn.tsx`, `SignUp.tsx`, `ResetPassword.tsx`, `TwoStepCode.tsx`, `contract.ts`, `sample.ts`. Written for React 19 and Tailwind CSS 4.3. Client components; whole pages, outside the AppShell.
Numbers: `app-rules.md` sections 1, 7 and 10.

## When to use it

Getting a person into the product: signing in, creating an account (from an invite too), resetting a password, and the second step of signing in.

## Anatomy

*   `AuthLayout`: the product's mark and name, one centred card with the h1 and one grey line, the way to the other screen under it.
*   `SignIn`: email and password, "Forgot your password?", the submit, then other ways in ("Continue with Google").
*   `SignUp`: name, email, a password with its rule said under it, the submit, the terms, other ways in. An invite fills in the email, locks it and says who sent it.
*   `ResetPassword`: the email, then "Check your email" with the address and a way to send the link again. It never says whether an account exists.
*   `TwoStepCode`: a six-digit CodeInput that submits on the last digit, "Trust this browser", and a backup code as the way out.

Each screen has its own copy and samples (`signInCopy`, `signInSamples`, and so on); the product's name is in the copy.

`copy` holds the words, shown at once; `state` holds what loads.

## Setting it up

```bash
node <kit>/scripts/add.mjs auth --project .
```

## States

| State | What shows |
| ----- | ---------- |
| Filled | What is remembered: the email; providers; an invite; the code sent by text |
| Empty | A blank form, no providers |
| Loading | A submit on its way: the fields off, the button busy, the form marked busy |
| Error | The submit failed: an announced InlineAlert at the top of the card saying what to check; the form stays |

## Keyboard and touch

Fields in order, then the submit, then the providers, then the links; every standalone link has a 44px target. Fields carry their autocomplete names (email, current-password, new-password), so password managers fill them.

## Rules

*   Say what went wrong and what to check; never only "Invalid credentials".
*   Say the password rule before it is broken.
*   The auth screens are the only ones outside the shell; keep them to one card.
