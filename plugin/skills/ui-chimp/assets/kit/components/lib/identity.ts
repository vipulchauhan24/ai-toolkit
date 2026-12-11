export type Tone = "neutral" | "accent" | "success" | "warning" | "error" | "info";

/** The pale tint and dark ink of each tone: a status or the accent. Identity tints stay pale and out of charts. */
export const toneClass: Record<Tone, string> = {
  neutral: "bg-surface-active text-text",
  accent: "bg-accent-soft text-accent-soft-text",
  success: "bg-success-soft text-success-soft-text",
  warning: "bg-warning-soft text-warning-soft-text",
  error: "bg-error-soft text-error-soft-text",
  info: "bg-info-soft text-info-soft-text",
};

/** Up to two initials: the first letters of the first and the last word. "Imani Okafor" gives "IO". */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const first = words[0]!;
  const last = words.length > 1 ? words[words.length - 1]! : "";
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

const people: Tone[] = ["accent", "success", "warning", "info", "error"];

/** A stable tone for a name, so a person keeps their colour on every screen. */
export function toneFor(name: string): Tone {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return people[hash % people.length]!;
}
