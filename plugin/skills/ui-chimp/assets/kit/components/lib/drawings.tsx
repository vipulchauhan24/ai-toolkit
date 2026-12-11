import type { ReactNode } from "react";

// The kit's 12 line drawings for empty states. They are inline SVG, not image files, so they take the dealt colours
// and follow dark mode: outlines in the faint text role, one soft accent shape behind, one detail in the accent. Each
// is drawn on a 120 by 96 grid with a 1.5px stroke and round ends.

export const DRAWINGS = ["box", "people", "file", "folder", "key", "chart", "search", "inbox", "plug", "calendar", "bell", "lock"] as const;
export type DrawingName = (typeof DRAWINGS)[number];

const ink = "var(--color-text-faint)";
const soft = "var(--color-accent-soft)";
const accent = "var(--color-accent)";

const art: Record<DrawingName, ReactNode> = {
  box: (
    <>
      <ellipse cx="60" cy="80" rx="38" ry="6" fill={soft} stroke="none" />
      <path d="M30 40 L60 28 L90 40 L60 52 Z" />
      <path d="M30 40 V68 L60 80 V52" />
      <path d="M90 40 V68 L60 80" />
      <path d="M30 40 L20 30 L50 18 L60 28" />
      <path d="M90 40 L100 30 L70 18 L60 28" stroke={accent} />
    </>
  ),
  people: (
    <>
      <circle cx="74" cy="44" r="26" fill={soft} stroke="none" />
      <circle cx="48" cy="36" r="10" />
      <path d="M28 74 C28 60 38 52 48 52 C58 52 68 60 68 74" />
      <circle cx="78" cy="40" r="8" stroke={accent} />
      <path d="M66 70 C66 60 72 54 78 54 C86 54 94 60 94 72" />
    </>
  ),
  file: (
    <>
      <rect x="50" y="20" width="44" height="60" rx="6" fill={soft} stroke="none" />
      <path d="M36 14 H64 L80 30 V80 A4 4 0 0 1 76 84 H36 A4 4 0 0 1 32 80 V18 A4 4 0 0 1 36 14 Z" />
      <path d="M64 14 V30 H80" />
      <path d="M42 46 H70 M42 56 H70 M42 66 H60" />
      <path d="M42 36 H54" stroke={accent} />
    </>
  ),
  folder: (
    <>
      <rect x="20" y="40" width="70" height="40" rx="6" fill={soft} stroke="none" />
      <path d="M26 26 H48 L56 34 H94 A4 4 0 0 1 98 38 V76 A4 4 0 0 1 94 80 H26 A4 4 0 0 1 22 76 V30 A4 4 0 0 1 26 26 Z" />
      <path d="M22 44 H98" />
      <path d="M52 60 H68" stroke={accent} />
    </>
  ),
  key: (
    <>
      <circle cx="42" cy="48" r="24" fill={soft} stroke="none" />
      <circle cx="42" cy="48" r="14" />
      <circle cx="42" cy="48" r="4" stroke={accent} />
      <path d="M56 48 H98 M86 48 V58 M76 48 V56" />
    </>
  ),
  chart: (
    <>
      <rect x="30" y="24" width="64" height="52" rx="6" fill={soft} stroke="none" />
      <path d="M24 80 H100" />
      <path d="M24 18 V80" />
      <rect x="36" y="56" width="12" height="24" />
      <rect x="56" y="44" width="12" height="36" />
      <rect x="76" y="30" width="12" height="50" stroke={accent} />
    </>
  ),
  search: (
    <>
      <rect x="22" y="22" width="56" height="58" rx="6" fill={soft} stroke="none" />
      <path d="M30 32 H66 M30 44 H58 M30 56 H50" />
      <circle cx="72" cy="58" r="16" />
      <path d="M84 70 L98 84" stroke={accent} />
    </>
  ),
  inbox: (
    <>
      <rect x="26" y="54" width="68" height="24" rx="4" fill={soft} stroke="none" />
      <path d="M24 54 L34 24 H86 L96 54 V76 A4 4 0 0 1 92 80 H28 A4 4 0 0 1 24 76 Z" />
      <path d="M24 54 H46 L50 62 H70 L74 54 H96" />
      <path d="M50 38 H70" stroke={accent} />
    </>
  ),
  plug: (
    <>
      <circle cx="62" cy="40" r="24" fill={soft} stroke="none" />
      <path d="M48 18 V30 M76 18 V30" />
      <path d="M40 30 H84 V44 A22 22 0 0 1 40 44 Z" />
      <path d="M62 66 V74 C62 84 46 84 36 84 H20" />
      <path d="M58 46 L64 40 L60 40 L66 34" stroke={accent} />
    </>
  ),
  calendar: (
    <>
      <rect x="30" y="34" width="66" height="46" rx="6" fill={soft} stroke="none" />
      <rect x="24" y="22" width="72" height="58" rx="6" />
      <path d="M24 38 H96 M42 14 V28 M78 14 V28" />
      <path d="M38 52 H46 M56 52 H64 M74 52 H82 M38 66 H46 M56 66 H64" />
      <path d="M72 62 L76 68 L84 60" stroke={accent} />
    </>
  ),
  bell: (
    <>
      <circle cx="60" cy="48" r="28" fill={soft} stroke="none" />
      <path d="M40 66 V48 A20 20 0 0 1 80 48 V66 L86 72 H34 Z" />
      <path d="M54 78 A6 6 0 0 0 66 78" />
      <path d="M60 22 V28" />
      <path d="M90 30 A26 26 0 0 1 96 46" stroke={accent} />
    </>
  ),
  lock: (
    <>
      <rect x="40" y="44" width="52" height="38" rx="6" fill={soft} stroke="none" />
      <path d="M46 42 V32 A14 14 0 0 1 74 32 V42" />
      <rect x="36" y="42" width="48" height="38" rx="6" />
      <path d="M60 56 V66" stroke={accent} />
      <circle cx="60" cy="56" r="3" stroke={accent} />
    </>
  ),
};

/** One drawing, 120 by 96 at its natural size; set a width class on the parent to scale it. Hidden from screen readers. */
export function Drawing({ name, className }: { name: DrawingName; className?: string }) {
  return (
    <svg viewBox="0 0 120 96" aria-hidden="true" fill="none" stroke={ink} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className}>
      {art[name]}
    </svg>
  );
}
