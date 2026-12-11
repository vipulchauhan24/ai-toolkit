import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { cx } from "../lib/cx";
import { initials, toneClass, toneFor, type Tone } from "../lib/identity";
import { variants } from "../lib/variants";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3. No state of its own: it works in a server component.

const size = variants({
  base: "relative inline-flex flex-none select-none items-center justify-center rounded-full font-medium",
  variants: { size: { sm: "size-6 text-micro", md: "size-8 text-meta", lg: "size-10 text-body" } },
  defaults: { size: "md" },
});

const presenceTone = { online: "bg-success", away: "bg-warning", busy: "bg-error", offline: "bg-text-faint" } as const;

export type AvatarProps = {
  /** Whose it is. Spoken, and the source of the initials. */
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  /** A small dot at the corner. Pair it with text elsewhere: colour alone is not enough. */
  presence?: keyof typeof presenceTone;
  /** Overrides the tone the name gives. */
  tone?: Tone;
  /** Layout only. */
  className?: string;
};

/** A person as a circle: their picture, or their initials on a pale tint that is theirs on every screen. */
export function Avatar({ name, src, size: sizeName, presence, tone, className }: AvatarProps) {
  return (
    <BaseAvatar.Root data-kit="Avatar" aria-label={presence ? `${name}, ${presence}` : name} className={cx(size({ size: sizeName }), className)}>
      {src ? <BaseAvatar.Image src={src} alt="" className="size-full rounded-full object-cover" /> : null}
      <BaseAvatar.Fallback className={cx("flex size-full items-center justify-center rounded-full", toneClass[tone ?? toneFor(name)])}>{initials(name)}</BaseAvatar.Fallback>
      {presence ? <span aria-hidden="true" className={cx("absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-surface", presenceTone[presence])} /> : null}
    </BaseAvatar.Root>
  );
}

export type AvatarGroupProps = {
  people: { name: string; src?: string }[];
  /** Shows this many, then "+N". */
  max?: number;
  size?: "sm" | "md" | "lg";
  /** Layout only. */
  className?: string;
};

/** A stack of people. The rest are counted, never dropped silently. */
export function AvatarGroup({ people, max = 4, size: sizeName = "md", className }: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  const names = people.map((p) => p.name);
  const spoken = names.length > 2 ? `${names.slice(0, 2).join(", ")} and ${names.length - 2} more` : names.join(" and ");
  return (
    <div data-kit="AvatarGroup" role="group" aria-label={spoken} className={cx("flex items-center -space-x-2", className)}>
      {shown.map((person) => (
        <Avatar key={person.name} {...person} size={sizeName} className="ring-2 ring-surface" />
      ))}
      {rest > 0 ? (
        <span className={cx(size({ size: sizeName }), "bg-surface-active text-text-muted ring-2 ring-surface")} aria-hidden="true">
          +{rest}
        </span>
      ) : null}
    </div>
  );
}
