import { cx } from "../lib/cx";

// Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.

export type KbdProps = {
  /** The keys, in order: ["Ctrl", "K"]. Each is drawn as its own key. */
  keys: string[];
  /** Spoken form when the symbols read badly: "Command K" for ["⌘", "K"]. */
  label?: string;
  /** Layout only. */
  className?: string;
};

/** A keyboard shortcut. Mono, small, on a raised key. Put it beside the action it triggers, inside a tooltip or a menu item. */
export function Kbd({ keys, label, className }: KbdProps) {
  return (
    <kbd data-kit="Kbd" aria-label={label} className={cx("inline-flex items-center gap-1 font-mono text-meta text-text-muted", className)}>
      {keys.map((key, i) => (
        <span key={`${key}-${i}`} aria-hidden={label ? "true" : undefined} className="inline-flex h-5 min-w-5 items-center justify-center rounded-chip border border-border-control bg-surface-raised px-1">
          {key}
        </span>
      ))}
    </kbd>
  );
}
