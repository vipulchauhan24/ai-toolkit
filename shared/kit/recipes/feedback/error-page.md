# Error page

`components/feedback/ErrorPage.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code of its own.
Numbers: `app-rules.md` section 10.

## When to use it

A whole page that cannot be shown: not found (404), a failure on the server (500), no access (403). In Next.js, use it
in `not-found.tsx`, `error.tsx` and the page that checks access. A block that failed inside a working page is an
InlineAlert, never this.

## Anatomy

Centred on the page ground: the product's mark and name (`product`) when it stands outside the shell, a drawing
(search, plug or lock), "Error 404" in grey mono, the title (24px), one sentence, the way back, a second way, and the
error ID with a copy button (`reference`). `embedded` draws it inside another page with an h2.

## States

| Kind | Default title | Way back |
| ---- | ------------- | -------- |
| `not-found` | This page does not exist | "Go to overview" |
| `server` | This page could not load | "Try again"; the error ID for support |
| `no-access` | You do not have access to this page | "Request access", "Switch workspace" |

## Keyboard and touch

The actions and the copy button are the tab stops. The page has one main landmark and one h1.

## Rules

*   Say what happened in words; never only a code, never "Oops".
*   Always offer a way back into the product.
*   Show the error ID on a server error so support can find it.
