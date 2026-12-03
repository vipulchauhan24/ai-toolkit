"use client";

import { Button } from "@base-ui/react/button";
import { useEffect, useState } from "react";
import { cx } from "../lib/cx";
import { iconProps, Monitor, Moon, Sun } from "../lib/icons";
import { THEME_KEY, type ThemePreference } from "./theme-script";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

const choices = [
  { value: "system", label: "System theme", Icon: Monitor },
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "dark", label: "Dark theme", Icon: Moon },
] as const;

function apply(preference: ThemePreference) {
  const root = document.documentElement;
  const dark = preference === "dark" || (preference === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  root.dataset.theme = dark ? "dark" : "light";
  root.dataset.themePref = preference;
}

/**
 * A three-way switch: system, light, dark. The choice is remembered in this browser. Pair it with themeScript() in
 * the <head>, which sets the theme before the first paint.
 */
export function ThemeSwitch({ className }: { /** Layout only. */ className?: string }) {
  const [preference, setPreference] = useState<ThemePreference | null>(null);

  useEffect(() => {
    const saved = document.documentElement.dataset.themePref;
    setPreference(saved === "light" || saved === "dark" ? saved : "system");
  }, []);

  // While the preference is "system", follow the operating system as it changes.
  useEffect(() => {
    if (preference !== "system") return;
    const list = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = () => apply("system");
    list.addEventListener("change", follow);
    return () => list.removeEventListener("change", follow);
  }, [preference]);

  function choose(next: ThemePreference) {
    setPreference(next);
    apply(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Private windows and blocked storage: the choice lasts until the page closes.
    }
  }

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
