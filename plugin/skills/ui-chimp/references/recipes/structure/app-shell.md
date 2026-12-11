# App shell

`components/structure/AppShell.tsx`. Written for React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §3 (the five shells), A §12 (the phone).

## When to use it

The frame of every app screen: the navigation, the top bar and the canvas that scrolls. One shell per product, chosen once from the kind of product (`kinds.json` names a shell for each kind).

## Variants

| `variant` | What it is | Numbers |
| --------- | ---------- | ------- |
| `open` | The sidebar sits on the page ground with one hairline between it and the canvas; no top bar | Sidebar 232px; the page header starts about 32px from the top |
| `framed` | A tinted frame (sidebar and top bar share one ground) around a white sheet | Sheet inset 8px from the right and bottom edges, panel radius, 1px edge, no shadow |
| `ruled` | A top bar across the whole width, divided from the sidebar and canvas by 1px rules | Top bar 64px; sidebar 232px |
| `rail` | An icon rail instead of a labelled sidebar | 56px; give the Sidebar `rail` too |
| `top` | No sidebar: a top bar over a centred column | Top bar 48px; the column is a Container |

## Anatomy

A skip link, the folded bar (below 1100px), the sidebar column, the top bar and the canvas. The shell fills the height of its parent: a page puts it in `h-dvh`. The canvas is the one element that scrolls; the chrome stays.

## States

| State | What happens |
| ----- | ------------ |
| 1100px and up | Sidebar and top bar show; the canvas scrolls |
| Below 1100px | Both fold into one 48px bar: a menu button, the screen's name (`title`) and at most one action (`mobileAction`) |
| Menu open | A sheet holds the sidebar (or `menu`). Choosing a link closes it |
| Skip link | Hidden until it has the keyboard focus, then it jumps to the canvas |

## Keyboard and touch

Tab reaches the skip link first, then the menu button (folded) or the sidebar and the top bar, then the canvas. The menu button is at least 44px on a touch screen.

## Rules

*   Use one shell. Do not mix a sidebar and a rail, or two top bars.
*   A dark or saturated sidebar against a light canvas is not used: dark screens use one ground everywhere.
*   The product is named at the top of the sidebar, or in the top bar for `top`. A shell whose product cannot be named reads as a template.
*   No floating button unless it is the screen's one primary action and covers nothing at any width.
*   `title` is the screen's name, a noun. Pass `main={false}` only when the shell sits inside a page that already has its own `<main>`, such as a preview.
