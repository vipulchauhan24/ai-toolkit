# Theme switch

`components/foundations/ThemeSwitch.tsx` and `theme-script.ts`. Written for @base-ui/react 1.9, React 19 and
Tailwind CSS 4.3.

## When to use it

Once per product, in the top bar, the account menu or the sidebar foot. It lets the person choose system, light or dark,
and remembers the choice in this browser.

## Setting it up

Put the script in the `<head>` of the root layout, so the theme is set before the first paint and nothing flashes:

```tsx
<html lang="en" suppressHydrationWarning>
  <head>
    <script dangerouslySetInnerHTML={{ __html: themeScript("system") }} />
  </head>
```

`themeScript` takes the first-visit preference: `"system"` follows the operating system; `"light"` or `"dark"` starts
there. The script writes `data-theme` (`light` or `dark`, what the colour tokens read) and `data-theme-pref` (what the
switch shows) on `<html>`. The dark tokens apply under `:root[data-theme="dark"]`, so the script is required.

## Anatomy

A three-button group, each an icon with a name for screen readers: system (monitor), light (sun), dark (moon). The
chosen one sits on a raised surface; the others are quiet. While the choice is "system" the page follows the operating
system as it changes.

## States

| State | What happens |
| ----- | ------------ |
| Pressed | The chosen button is `aria-pressed`, on the surface, with full-strength text |
| Focus | A 2px ring in the `focus` role on keyboard focus |

## Keyboard and touch

Tab reaches each button; Enter and Space choose. On a touch screen each button is 44px square.

## Rules

*   If storage is blocked (a private window), the choice lasts until the page closes.
*   `className` adds layout only.
