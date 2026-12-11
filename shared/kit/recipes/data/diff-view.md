# Diff view

`components/data/DiffView.tsx`. Written for React 19 and Tailwind CSS 4.3. A client component.

## When to use it

What changed between two versions of a text or a file: a configuration change waiting for approval, two revisions of
a template. The difference is worked out line by line from `before` and `after`.

## Anatomy

*   A bar with the file name and the counts: "+3 −2" in the success and error colours, with the words for a screen
    reader.
*   One row per line: the old and new line numbers, a sign column (+ or −), the code in mono, highlighted by
    `language`.
*   Removed lines on the error soft tint, added lines on the success soft tint. Each is also read out as "Removed:" or
    "Added:", so colour is never the only signal.
*   Runs of unchanged lines beyond `context` (3) fold into a "Show 12 unchanged lines" button.

## States

| State | What happens |
| ----- | ------------ |
| Folded | A run of unchanged lines is one button |
| Opened | The run shows in place; it stays open |
| No change | Every line unchanged, folded; the counts read "+0 −0" |

## Keyboard and touch

The code area is one tab stop for sideways scrolling; each fold button is a tab stop, 44px on a touch screen.

## Rules

*   For more than about two thousand lines, diff on the server and show the hunks: the browser work grows with the
    product of the two lengths.
*   Name the file in `title`, as a person would find it.
