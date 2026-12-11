"use client";

import { previews } from "./registry";
import type { SampleState } from "@kit/templates/screen-state";

export function Preview({ name, state }: { name: string; state: SampleState }) {
  const entry = previews[name];
  return entry ? <>{entry.render(state)}</> : null;
}
