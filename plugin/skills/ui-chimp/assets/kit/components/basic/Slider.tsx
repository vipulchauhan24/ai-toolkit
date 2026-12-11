"use client";

import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cx } from "../lib/cx";
import { fieldLabel } from "../lib/styles";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type SliderProps = {
  /** What it sets: "Price range". Always visible. */
  label: string;
  /** One number for a single thumb; two for a range. */
  value?: number | number[];
  defaultValue?: number | number[];
  onValueChange?: (value: number | number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Names each thumb for screen readers: ["Lowest price", "Highest price"]. A range needs them. */
  thumbLabels?: string[];
  disabled?: boolean;
  /** Layout only. */
  className?: string;
};

/** A value or a range chosen by dragging. The current value is shown beside the label. */
export function Slider({ label, value, defaultValue, onValueChange, min = 0, max = 100, step = 1, thumbLabels, disabled, className }: SliderProps) {
  const current = value ?? defaultValue ?? min;
  const thumbs = Array.isArray(current) ? current.length : 1;
  return (
    <BaseSlider.Root data-kit="Slider" value={value} defaultValue={defaultValue ?? (value === undefined ? min : undefined)} onValueChange={onValueChange} min={min} max={max} step={step} disabled={disabled} className={cx("flex min-w-0 flex-col gap-2", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <BaseSlider.Label className={fieldLabel}>{label}</BaseSlider.Label>
        <BaseSlider.Value className="text-body text-text-muted tabular-nums" />
      </div>
      <BaseSlider.Control data-kit-hit className="flex h-5 w-full touch-none items-center select-none data-[disabled]:cursor-not-allowed pointer-coarse:h-11">
        <BaseSlider.Track className="h-1.5 w-full rounded-full bg-surface-active">
          <BaseSlider.Indicator className="rounded-full bg-primary data-[disabled]:bg-text-faint" />
          {Array.from({ length: thumbs }, (_, index) => (
            <BaseSlider.Thumb
              key={index}
              index={index}
              aria-label={thumbLabels?.[index] ?? (thumbs === 1 ? label : undefined)}
              className="size-5 rounded-full border border-border-control bg-surface shadow-raised has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus data-[disabled]:border-border data-[disabled]:bg-surface-raised"
            />
          ))}
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}
