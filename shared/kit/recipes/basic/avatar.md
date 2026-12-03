# Avatar and group

`components/basic/Avatar.tsx`. On Base UI `Avatar`. Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
Numbers: T2.1 A §7.7 (24 to 32px avatars, circles for people), §0 (people as themselves).

## When to use it

A person: an author, an assignee, a member. A workspace, a project or an object with no picture is an `IdentityTile`.

## Anatomy

A circle in `sm` 24px, `md` 32px or `lg` 40px: the picture, or two initials on a pale tint. The tint comes from the name, so a person keeps their colour on every screen; set `tone` to override. `presence` adds a 10px dot at the corner (online, away, busy, offline) and is spoken as part of the name.

## Group

`AvatarGroup` overlaps its avatars with a surface ring and counts the rest ("+3") instead of dropping them. It is named for screen readers: "Imani, Joaquín and 4 more".

## Rules

*   `name` is required: it is the spoken name and the source of the initials.
*   A dot is never the only sign of presence: say it in text where it matters.
*   Identity tints stay pale and out of chart legends.
