# Breadcrumbs

`components/structure/Breadcrumbs.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code of its own: it works in a server component.
Numbers: ours. Levels are links, the page is last; the trail keeps the first level and the last ones.

## When to use it

Where the person is in a product that nests: customers, a customer, a project, an invoice. Not for a product with two levels, where the page title says it.

## Anatomy

A `nav` named "Breadcrumb" with an ordered list. Each level above the page is a link; the page itself is last, in full-strength text, and not a link (`aria-current="page"`). Chevrons between levels are decoration.

## States

| State | What happens |
| ----- | ------------ |
| Short trail | Every level shows |
| Long trail | Above `max` (4 by default) the first level stays, the middle levels go behind an ellipsis menu, and the last two stay |
| Narrow column | The last level is cut with an ellipsis, never wrapped |
| Phone | Only the way back shows: the parent level with a back chevron, 44px high |

## Keyboard and touch

Tab moves through the links and the ellipsis button in order. The menu behaves as a Menu.

## Rules

*   The trail is the product's structure, not the person's history.
*   The last level is the current page's name, the same noun as the title.
*   Do not put breadcrumbs and a back button in the same header.
