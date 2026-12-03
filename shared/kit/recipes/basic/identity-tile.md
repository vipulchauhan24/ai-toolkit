# Identity tile

`components/basic/IdentityTile.tsx`. Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.
Numbers: T2.1 A §0 (give the product a face: its mark and name, drawn for this product, never a black square with a letter).

## When to use it

The default mark of a workspace, a project, an integration or any object that has no picture: initials on a pale tint. A person is an `Avatar`.

## Anatomy

A rounded square in `sm` 24px, `md` 32px, `lg` 40px or `xl` 56px, with two initials in weight 600. The tint is stable for a name; set `tone` (`neutral`, `accent`, `success`, `warning`, `error`, `info`) to choose. It is announced as an image named after the thing.

## Rules

*   Use the object's own name, so the tile is recognisable on every screen.
*   Replace it with the real picture or logo when there is one.
*   `className` adds layout only.
