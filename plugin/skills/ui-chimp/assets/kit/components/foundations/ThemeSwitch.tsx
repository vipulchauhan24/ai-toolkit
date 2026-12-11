"use client";

import { Button } from "@base-ui/react/button";
import { cx } from "../lib/cx";
import { iconProps, Monitor, Moon, Sun } from "../lib/icons";
import { useTheme } from "./use-theme";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

const choices = [
  { value: "system", label: "System theme", Icon: Monitor },
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "dark", label: "Dark theme", Icon: Moon },
] as const;

/**
 * A three-way switch: system, light, dark. The choice is remembered in this browser. Pair it with themeScript() in
 * the <head>, which sets the theme before the first paint.
 */
export function ThemeSwitch({ className }: { /** Layout only. */ className?: string }) {
  const { preference, choose } = useTheme();

  return (
    <div data-kit="ThemeSwitch" role="group" aria-label="Theme" className={cx("inline-flex gap-0.5 rounded-control border border-border bg-surface-raised p-0.5", className)}>
      {choices.map(({ value, label, Icon }) => (
        <Button
          key={value}
          aria-label={label}
          aria-pressed={preference === value}
          onClick={() => choose(value)}
          className="inline-flex size-(--control-h-sm) cursor-pointer items-center justify-center rounded-chip text-text-muted transition-[background-color,color] duration-(--motion-duration-color) ease-hover hover:text-text focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus aria-pressed:bg-surface aria-pressed:text-text aria-pressed:shadow-raised pointer-coarse:size-11"
        >
          <Icon {...iconProps} />
        </Button>
      ))}
    </div>
  );
}
