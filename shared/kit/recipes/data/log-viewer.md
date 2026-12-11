# Log viewer

`components/data/LogViewer.tsx`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3. A client component.

## When to use it

Output that arrives line by line: a build, an export run, a webhook delivery log. For finished code a person copies,
CodeBlock; for events by people, ActivityFeed.

## Anatomy

*   A bar: the log's name, a green "Live" mark while `live`, and a level filter (All, Warnings, Errors).
*   Lines in the mono face: the time in tabular figures, the level as a word (debug and info grey, warn in the
    warning colour, error in the error colour), and the text. Error lines sit on the error soft tint.
*   A fixed height (`height`, 320 by default) that scrolls.
*   "Jump to latest" at the bottom right when the person has scrolled up.

## States

| State | What happens |
| ----- | ------------ |
| Following | New lines scroll into view |
| Scrolled up | It stops following; "Jump to latest" shows |
| Filtered | Only the chosen levels; an empty filter says "No lines at this level." |
| Empty | "No output yet." |

## Keyboard and touch

The filter is a segmented control; the log area is one tab stop for scrolling; "Jump to latest" follows when shown.
The log is not read aloud as it streams.

## Rules

*   Append lines to the array; never rebuild it with new IDs, or the viewer cannot tell what is new.
*   Keep the level as a word: colour alone does not say error.
*   Cap the lines kept in the browser (a few thousand); link to the full log for the rest.
