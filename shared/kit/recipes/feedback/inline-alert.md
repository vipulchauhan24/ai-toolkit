# Inline alert

`components/feedback/InlineAlert.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code: it works in a
server component.
Numbers: `app-rules.md` section 10 (error states).

## When to use it

A message beside what it is about: a block whose data failed to load, a form that could not be saved, a warning on
one record. A form field's own error goes under the field (Field); news for the page is a NoticeStrip.

## Anatomy

A quiet box on the raised surface with a 1px border: the icon in the tone's colour (info, success, warning, error),
an optional title in ink, the message in grey, and the way out (`action`) under it.

## States

| Tone | Icon | Use |
| ---- | ---- | --- |
| `error` | A circled cross | Something failed: what, when the data was last good, a retry |
| `warning` | A triangle | Something will go wrong if left |
| `success` | A circled tick | A finished change that the person should know about |
| `info` | A circled i | A rule that applies here |

## Keyboard and touch

The action is the only tab stop. With `live`, an alert that appears after the page has loaded is announced: an error
as an alert, the rest as a status.

## Rules

*   Inside the block that failed, never a full-screen error for one block.
*   Say what failed and what to do: "Could not load invoices. The last good data is from 09:14."
*   The colour lives on the icon only: red is a signal, not a texture.
