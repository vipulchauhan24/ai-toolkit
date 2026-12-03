# Link

`components/basic/TextLink.tsx`, a plain `<a>`. Written for React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §7.5 (link colour on a name cell, no underline), §9.2.

## When to use it

Anything that goes somewhere: another page, a section, a file, an outside site. An action that changes something is a
`Button`.

## Variants

| Variant | Look | Use |
| ------- | ---- | --- |
| `inline` | The `link` role, underlined | Inside a sentence. Underlined, so it is never told apart from text by colour alone |
| `standalone` | Bold, with an arrow, underlined on hover | On its own line: "Open the gallery", "View all" |

`external` opens a new tab (`rel="noopener noreferrer"`), shows the diagonal arrow and adds "(opens in a new tab)" for
screen readers.

## States

| State | What happens |
| ----- | ------------ |
| Hover | The inline underline thickens; the standalone link gains an underline |
| Focus | A 2px ring in the `focus` role, 2px outside, on keyboard focus only |

## Rules

*   An inline link sits in a sentence. A link alone on a line is `standalone`: it must reach 44px on a touch screen,
    and only `standalone` does.
*   Link text says where it goes ("Read the format guide"), not "click here".
*   With a router, wrap the destination in its `Link` and give it the same classes, or pass the router's `href`.
*   `className` adds layout only.
