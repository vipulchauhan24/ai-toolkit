import { deriveRoles, rolesToCss } from "@kit/scripts/lib/palette.mjs";
import palettes from "@kit/tokens/palettes.json";
import radii from "@kit/tokens/radius.json";

type Palette = (typeof palettes.palettes)[number];

/**
 * CSS that re-deals a matrix page: another palette and another radius set, chosen by ?palette= and ?radius=.
 * The page keeps the kit's default tokens when neither is given.
 */
export function look({ palette, radius }: { palette?: string; radius?: string }): string {
  const parts: string[] = [];
  const seed: Palette | undefined = palettes.palettes.find((p) => p.id === palette);
  if (seed) {
    const ink = ["ink", "ink-cool", "ink-warm"].includes(seed.id) ? "ink" : "accent";
    parts.push(`:root{${rolesToCss(deriveRoles(seed, "light", { primary: ink }), "")}}`);
    parts.push(`:root[data-theme="dark"]{${rolesToCss(deriveRoles(seed, "dark", { primary: ink }), "")}}`);
  }
  const set = radii.sets.find((r) => r.id === radius);
  if (set) {
    const rem = (px: number) => (px >= 999 ? "9999px" : `${px / 16}rem`);
    parts.push(`:root{--radius-panel:${rem(set.panel)};--radius-control:${rem(set.control)};--radius-field:${rem(set.field)};--radius-chip:${rem(set.chip)}}`);
  }
  return parts.join("");
}
