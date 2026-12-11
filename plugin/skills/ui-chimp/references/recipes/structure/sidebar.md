# Sidebar

`components/structure/Sidebar.tsx`. On Base UI `Collapsible`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §3.1 (width, rows, icons, active item, groups, counts, the rail).

## When to use it

The navigation of an app: the destinations a person moves between. Rows are other screens, never anchors into the current page. For five destinations or fewer when the width matters, use the rail form.

## Anatomy

| Part | Numbers |
| ---- | ------- |
| Head | The product's mark and name, or a WorkspaceSwitcher |
| Group label | Sentence case, grey, 12px, with 24px of air above; never uppercase |
| Row | 32px hit area on a 34px pitch (44px on a touch screen); 16px outline icon at 1.5px stroke; 14px label at regular weight |
| Current item | A neutral grey pill, label unchanged, `aria-current="page"`; one at a time |
| Count | Only on a queue that needs action, with the noun clear from the label: "Requests 5" |
| Utilities | Settings and help, pinned to the bottom |
| Foot | The signed-in person: an AccountMenu in its row form |

## Rail

`rail` shows icons only, in a 56px column. Every item needs an icon, a tooltip and an accessible name (the label). Groups are split by a short 20px hairline and carry no labels. A rail becomes the bottom bar on a phone.

## States

| State | What happens |
| ----- | ------------ |
| Hover | A raised tint behind the row |
| Focus | A 2px ring inside the row |
| Group folded | A `collapsible` group closes to its label; the chevron turns |
| Overflow | The groups scroll inside the sidebar; the head and the foot stay |

## Keyboard and touch

Tab moves through the links in order; a group label is a button that Enter and Space toggle. Rows grow to 44px on a touch screen.

## Rules

*   Labels by default. A rail has five destinations at most.
*   Pinned items are a group with the label "Pinned" at the top; do not add a second kind of list.
*   Exactly one item is `current`.
*   A count on every row is noise: use it only on the one queue that needs action.
*   Keep groups to five or six rows; fold a long group instead of scrolling the page.
