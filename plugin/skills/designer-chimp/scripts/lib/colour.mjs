/*
  colour.mjs - colour maths for the kit: hex, OKLCH, WCAG contrast, and a way to nudge a colour until it reads.

  Standard library only. Node.js 22 or newer.
*/

const clamp01 = x => Math.min(1, Math.max(0, x));

export function parseHex(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) throw new Error(`not a 6-digit hex colour: ${hex}`);
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export const toHex = ({ r, g, b }) => '#' + [r, g, b].map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');

const toLinear = v => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const fromLinear = v => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

/** WCAG relative luminance. */
export function luminance(hex) {
  const { r, g, b } = parseHex(hex);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** WCAG contrast ratio, rounded to two places. */
export function contrast(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
}

/** Hex to OKLCH: l 0..1, c about 0..0.4, h in degrees. */
export function toOklch(hex) {
  const { r, g, b } = parseHex(hex);
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const mm = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * mm - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * mm + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * mm - 0.808675766 * s;
  const c = Math.hypot(a, bb);
  const h = c < 1e-4 ? 0 : ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360;
  return { l: L, c, h };
}

function oklchToLinear({ l, c, h }) {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

/** OKLCH to hex. When the colour is outside sRGB the chroma is reduced until it fits. */
export function fromOklch({ l, c, h }) {
  l = clamp01(l);
  let chroma = Math.max(0, c);
  for (let i = 0; i < 40; i++) {
    const rgb = oklchToLinear({ l, c: chroma, h });
    if (rgb.every(v => v >= -0.0005 && v <= 1.0005)) {
      return toHex({ r: fromLinear(clamp01(rgb[0])), g: fromLinear(clamp01(rgb[1])), b: fromLinear(clamp01(rgb[2])) });
    }
    chroma *= 0.93;
  }
  const v = fromLinear(clamp01(l ** 3));
  return toHex({ r: v, g: v, b: v });
}

/**
  Nudges the lightness of `fg` away from the backgrounds until it reaches `min` contrast against every one of them.
  Darkens on light backgrounds, lightens on dark ones. Keeps the hue and, as far as the gamut allows, the chroma.
*/
export function ensureContrast(fg, backgrounds, min) {
  const bgs = Array.isArray(backgrounds) ? backgrounds : [backgrounds];
  const lit = bgs.reduce((sum, b) => sum + luminance(b), 0) / bgs.length > 0.18;
  let { l, c, h } = toOklch(fg);
  let out = fromOklch({ l, c, h });
  for (let i = 0; i < 240 && !bgs.every(b => contrast(out, b) >= min); i++) {
    l += lit ? -0.005 : 0.005;
    if (l < 0 || l > 1) break;
    out = fromOklch({ l, c, h });
  }
  return out;
}

/** The lowest contrast of `fg` against any of the backgrounds. */
export const worstContrast = (fg, backgrounds) => Math.min(...(Array.isArray(backgrounds) ? backgrounds : [backgrounds]).map(b => contrast(fg, b)));
