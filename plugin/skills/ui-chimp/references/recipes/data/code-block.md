# Code block

`components/data/CodeBlock.tsx`, with the highlighter `components/lib/highlight.ts`. Written for React 19 and
Tailwind CSS 4.3. No client code of its own: the copy button is a client component.

## When to use it

Code a person reads or copies: an install command, an API example, a response, a config file. For a change to code,
DiffView; for output that streams, LogViewer; for one ID or key, a DescriptionList value with copy.

## Anatomy

*   A bar: the file name or what the snippet is (`title`), in mono, and a copy button named after it.
*   The code in the mono face at 12px on a 20px line, on the raised surface, with ligatures off so `===` reads as
    typed.
*   Line numbers at the left from four lines (`lineNumbers`), grey, not copied.
*   `marked` lines on the selection fill.
*   Colours from the deal's soft-text roles: keywords, strings, numbers, property names; comments grey. Languages:
    `ts`, `tsx`, `js`, `json`, `bash`, `python`, `css`, `html`, or `text` for none.

## States

| State | What happens |
| ----- | ------------ |
| Long lines | The block scrolls sideways; `wrap` wraps instead |
| Tall | `maxHeight` scrolls it inside the block |
| Copied | The copy button says so for two seconds and announces it |

## Keyboard and touch

The code area is one tab stop, so a keyboard can scroll it; its ring is drawn inside. The copy button follows.

## Rules

*   Show the code a person will really run: real package names, a placeholder only where their own value goes, in
    capitals (`INVOICES_KEY`).
*   One command per shell block when each is run on its own.
*   Never colour code by hand: pass `language`.
