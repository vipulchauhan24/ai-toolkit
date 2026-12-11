# Notice strip

`components/feedback/NoticeStrip.tsx`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3. A client
component.
Numbers: `app-rules.md` section 10.

## When to use it

One line of news about the page or the section it heads: a snapshot that does not refresh, a deadline coming, a
change that applies from now on. Not for a failure (InlineAlert in the block that failed) and not for the whole
product being limited (Banner).

## Anatomy

A 40px strip on a soft tint (`tone`: info, warning or neutral): a 16px icon, one line of words, one action as a
standalone link, and a close button when `dismissible`. It wraps on a phone.

## States

| State | What happens |
| ----- | ------------ |
| Shown | The tint, the line, the action |
| Dismissed | Gone; `onDismiss` lets the screen remember it |

## Keyboard and touch

The action and the close button ("Dismiss notice") are the tab stops. It is a status region: a screen reader hears it
when it appears.

## Rules

*   One line: what is true and what follows from it.
*   One notice on a screen. A notice tint is never a ground for a section.
*   Make it dismissible only when the news is no longer useful once read.
