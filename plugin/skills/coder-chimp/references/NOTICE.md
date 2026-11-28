# Notice

## Vercel's react-best-practices skill (MIT)

The eight React rule files in this skill are a copy of the 70 rule files from
`github.com/vercel-labs/agent-skills`, folder `skills/react-best-practices`, commit
`5a37a6329fbad3666c3207392a6a7c0110e92efb` (2026-11-20). The upstream skill is named
`vercel-react-best-practices` and was written by Vercel Engineering.

The skill's `SKILL.md` and the repository README state the MIT licence. The repository had
no licence file at that commit, so no copyright line could be copied. The standard MIT text
follows.

```text
MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Changes made by ai-toolkit

Layout:

*   The rules are grouped into one file per category and sorted by impact. Each heading
    carries the upstream rule ID.
*   Frontmatter became an "Impact" line. Links between rules became rule IDs.
*   The compiled `AGENTS.md` was not used, because at that commit it dropped code blocks
    from five rules.

Corrections, checked against the official docs on 2026-11-28:

| Rule | Change | Source |
| ---- | ------ | ------ |
| `client-swr-dedup` | `useSWRMutation` is a default export. The immutable hook is `useSWRImmutable` from `swr/immutable`, not a project file | swr.vercel.app/docs/mutation, swr.vercel.app/docs/revalidation |
| `bundle-defer-third-party` | `dynamic()` with `ssr: false` moved into a Client Component, because Next.js rejects it in a Server Component such as a layout | nextjs.org/docs/app/guides/lazy-loading |
| `bundle-barrel-imports` | Notes that `lucide-react` and `@mui/material` are optimized by default, and that `optimizePackageImports` is experimental | nextjs.org/docs/app/api-reference/config/next-config-js/optimizePackageImports |
| `rendering-script-defer-async` | `beforeInteractive` replaced with `lazyOnload`, and its real purpose noted | nextjs.org/docs/app/api-reference/components/script |
| `rendering-usetransition-loading` | State update after `await` wrapped in `startTransition`. The claim that new transitions cancel pending ones is replaced with the out-of-order warning | react.dev/reference/react/useTransition |
| `server-after-nonblocking` | Notes that `headers()` and `cookies()` throw inside `after()` in a Server Component | nextjs.org/docs/app/api-reference/functions/after |
| `advanced-event-handler-refs` | Removes the claim that `useEffectEvent` returns a stable function | react.dev/reference/react/useEffectEvent |
| `advanced-use-latest` | Title no longer says "stable" | react.dev/reference/react/useEffectEvent |

Addition:

| Rule | Change |
| ---- | ------ |
| `server-cache-lru` | A note on keying and access checks for a cache shared by all users, and on `null` results |

Everything else is the upstream text. Claims such as speed-ups and module counts are
Vercel's and were not re-measured.
