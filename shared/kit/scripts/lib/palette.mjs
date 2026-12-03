/*
  palette.mjs - turns a palette seed into the colour roles of the kit, for the light and the dark theme.

  A seed is { neutral: { hue, chroma }, accent }. Everything else is derived in OKLCH and nudged until it meets the
  contrast the kit promises, so 34 seeds do not need 68 hand-tuned sets of colours:

    text, muted and faint text   4.5:1 on the page and on all three surfaces
    link                         4.5:1 on the same four
    text on the accent           4.5:1
    a status colour              4.5:1 on the four; its soft pair 4.5:1 on its own tint
    focus ring                   3:1 on the page and on all three surfaces
    chart colours                3:1 on a surface
    borders                      about 1.2:1 on light, about 1.4:1 on dark (the range of real app screens)

  Standard library only. Node.js 22 or newer.
*/
import { contrast, ensureContrast, fromOklch, toOklch } from './colour.mjs';

export const STATUSES = ['success', 'warning', 'error', 'info'];
export const ROLE_NAMES = [
  'page', 'surface', 'surface-raised', 'surface-active',
  'border', 'border-subtle', 'border-control',
  'text', 'text-muted', 'text-faint',
  'accent', 'accent-hover', 'accent-text', 'accent-soft', 'accent-soft-text', 'link',
  'primary', 'primary-hover', 'primary-text',
  ...STATUSES.flatMap(s => [s, `${s}-text`, `${s}-soft`, `${s}-soft-text`]),
  'focus', 'selection', 'scrim',
  'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-muted', 'grid',
];

const STATUS_HUE = { success: 155, warning: 75, error: 25, info: 245 };
const INK = '#0b0b0b';

const better = bg => (contrast(bg, '#ffffff') >= contrast(bg, INK) ? '#ffffff' : INK);

/** "cool", "neutral" or "warm", from the hue and chroma of the grey. */
export function warmth({ hue, chroma }) {
  if (chroma < 0.003) return 'neutral';
  if (hue >= 20 && hue <= 110) return 'warm';
  if (hue >= 190 && hue <= 300) return 'cool';
  return 'tinted';
}

/**
  @param {{neutral: {hue: number, chroma: number}, accent: string}} seed
  @param {'light'|'dark'} theme
  @param {{primary?: 'ink'|'accent'}} options  what fills the primary button: the ink or the accent
  @returns {Record<string, string>} role name to hex
*/
export function deriveRoles(seed, theme, { primary = 'accent' } = {}) {
  const dark = theme === 'dark';
  const N = (l, k = 1) => fromOklch({ l, c: seed.neutral.chroma * k, h: seed.neutral.hue });
  const r = {};

  r.page = dark ? N(0.14) : N(0.972);
  r.surface = dark ? N(0.18) : '#ffffff';
  r['surface-raised'] = dark ? N(0.225) : N(0.955);
  r['surface-active'] = dark ? N(0.27) : N(0.93);
  const grounds = [r.page, r.surface, r['surface-raised'], r['surface-active']];

  r.border = dark ? N(0.3) : N(0.915);
  r['border-subtle'] = dark ? N(0.235) : N(0.952);
  r['border-control'] = dark ? N(0.4) : N(0.84);

  r.text = dark ? N(0.985) : N(0.2);
  r['text-muted'] = ensureContrast(dark ? N(0.78) : N(0.45), grounds, 4.5);
  r['text-faint'] = ensureContrast(dark ? N(0.7) : N(0.53), grounds, 4.5);

  // the accent: a near-black seed is an "ink" accent and turns near-white on dark
  const A = toOklch(seed.accent);
  const ink = A.c < 0.035 && A.l < 0.4;
  r.accent = dark ? fromOklch({ l: ink ? 0.96 : Math.max(A.l, 0.68), c: A.c, h: A.h }) : seed.accent.toLowerCase();
  const a = toOklch(r.accent);
  r['accent-text'] = better(r.accent);
  // hover moves away from the text, so the text only gets more readable: darker under white text, lighter under ink
  r['accent-hover'] = fromOklch({ l: a.l + (r['accent-text'] === '#ffffff' ? -0.05 : 0.05), c: a.c, h: a.h });
  r['accent-soft'] = dark ? fromOklch({ l: 0.27, c: Math.min(A.c * 0.4, 0.06), h: A.h }) : fromOklch({ l: 0.955, c: Math.min(A.c * 0.35, 0.045), h: A.h });
  r['accent-soft-text'] = ensureContrast(fromOklch({ l: dark ? 0.85 : 0.38, c: A.c * 0.8, h: A.h }), [r['accent-soft']], 4.5);
  r.link = ensureContrast(r.accent, grounds, 4.5);

  if (primary === 'ink') {
    r.primary = r.text;
    r['primary-hover'] = dark ? N(0.88) : N(0.3);
    r['primary-text'] = dark ? N(0.14) : '#ffffff';
  } else {
    r.primary = r.accent;
    r['primary-hover'] = r['accent-hover'];
    r['primary-text'] = r['accent-text'];
  }

  // status colours: when the accent is a green, success is the accent's hue so the screen has one green
  const hues = { ...STATUS_HUE };
  if (A.c > 0.06 && A.h >= 110 && A.h <= 175) hues.success = A.h;
  for (const status of STATUSES) {
    const h = hues[status];
    r[status] = ensureContrast(fromOklch({ l: dark ? 0.72 : 0.52, c: 0.17, h }), grounds, 4.5);
    r[`${status}-text`] = better(r[status]);
    r[`${status}-soft`] = dark ? fromOklch({ l: 0.26, c: 0.05, h }) : fromOklch({ l: 0.955, c: 0.04, h });
    r[`${status}-soft-text`] = ensureContrast(fromOklch({ l: dark ? 0.85 : 0.35, c: 0.12, h }), [r[`${status}-soft`]], 4.5);
  }

  r.focus = ensureContrast(r.accent, grounds, 3);
  r.selection = r['accent-soft'];
  r.scrim = dark ? '#000000' : N(0.15); // used at 40 to 60% opacity behind a dialog or a sheet

  // charts: the accent for the series that matters, neutrals and a few hues for the rest, 3:1 on a surface
  const onSurface = c => ensureContrast(c, [r.surface], 3);
  r['chart-1'] = onSurface(r.accent);
  // the other series: a fixed, familiar order of hues (blue, orange, green, pink, violet), skipping any within 40 degrees of
  // the accent, so a second and third series are never a muddy offset of the accent's own hue
  const apart = h => Math.min(Math.abs(h - A.h), 360 - Math.abs(h - A.h));
  [255, 40, 165, 340, 295].filter(h => apart(h) >= 40).slice(0, 3).forEach((h, i) => {
    r[`chart-${i + 2}`] = onSurface(fromOklch({ l: dark ? 0.74 : 0.58, c: 0.13, h }));
  });
  r['chart-muted'] = onSurface(N(dark ? 0.6 : 0.62));
  r.grid = dark ? N(0.27) : N(0.9);
  return r;
}

/** Role names and hex values as CSS custom properties, one per line. */
export function rolesToCss(roles, indent = '  ') {
  return ROLE_NAMES.map(name => `${indent}--color-${name}: ${roles[name]};`).join('\n');
}
