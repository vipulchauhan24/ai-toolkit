"use client";

import { useEffect, useState } from "react";
import { THEME_KEY, type ThemePreference } from "./theme-script";

// Written for React 19. The theme preference of this browser, for any control that changes it.

function apply(preference: ThemePreference) {
  const root = document.documentElement;
  const dark = preference === "dark" || (preference === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  root.dataset.theme = dark ? "dark" : "light";
  root.dataset.themePref = preference;
}

/**
 * The saved theme preference and a way to change it. `preference` is null until the page has read what was saved.
 * The choice is remembered in this browser; while it is "system" the theme follows the operating system.
 */
export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference | null>(null);

  useEffect(() => {
    const saved = document.documentElement.dataset.themePref;
    setPreference(saved === "light" || saved === "dark" ? saved : "system");
  }, []);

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

  return { preference, choose };
}
