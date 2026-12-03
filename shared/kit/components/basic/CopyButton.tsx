"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, iconProps } from "../lib/icons";
import { Button, type ButtonSize, type ButtonVariant } from "./Button";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type CopyButtonProps = {
  /** The text that goes on the clipboard. */
  value: string;
  /** Names the button: "Copy install command". The thing copied, not just "Copy". */
  label: string;
  /** Shown while copied. */
  copiedLabel?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Layout only. */
  className?: string;
};

/** A small icon button that copies a value and says so. The copied state is announced and lasts two seconds. */
export function CopyButton({ value, label, copiedLabel = "Copied", variant = "ghost", size = "sm", className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return; // the browser refused: say nothing rather than claim a copy that did not happen
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <span data-kit="CopyButton" className={className}>
      <Button iconOnly variant={variant} size={size} aria-label={copied ? copiedLabel : label} onClick={copy}>
        {copied ? <Check {...iconProps} /> : <Copy {...iconProps} />}
      </Button>
      <span role="status" className="sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </span>
  );
}
