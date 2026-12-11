"use client";

import { Field } from "@base-ui/react/field";
import { Fieldset } from "@base-ui/react/fieldset";
import { Popover } from "@base-ui/react/popover";
import { format, isValid, parse } from "date-fns";
import { useId, useState, type ReactNode } from "react";
import { DayPicker, type DateRange, type Matcher } from "react-day-picker";
import { cx } from "../lib/cx";
import { Calendar, ChevronLeft, ChevronRight, iconProps } from "../lib/icons";
import { fieldBox, fieldError, fieldHeight, fieldHelp, fieldLabel, popup, popupMotion, positioner, ring, ringInset } from "../lib/styles";
import { Button } from "./Button";

// Written for react-day-picker 9, date-fns 4, @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.
// react-day-picker draws the calendar with none of its own styles; every part is styled with the kit's roles here.

const ISO = "yyyy-MM-dd";
const hint = "Enter a date as YYYY-MM-DD, such as 2026-12-28.";

const days = {
  root: "text-body text-text",
  months: "relative flex flex-col gap-4",
  month: "flex flex-col gap-2",
  month_caption: "flex h-8 items-center justify-center",
  caption_label: "text-body font-medium",
  nav: "absolute inset-x-0 top-0 flex items-center justify-between",
  button_previous: cx("inline-flex size-8 cursor-pointer items-center justify-center rounded-chip text-text-muted hover:bg-surface-active hover:text-text pointer-coarse:size-11", ring),
  button_next: cx("inline-flex size-8 cursor-pointer items-center justify-center rounded-chip text-text-muted hover:bg-surface-active hover:text-text pointer-coarse:size-11", ring),
  month_grid: "w-full border-collapse",
  weekday: "size-9 text-center text-meta font-normal text-text-muted pointer-coarse:size-11",
  day: "p-0 text-center",
  day_button: cx("inline-flex size-9 cursor-pointer items-center justify-center rounded-chip text-body tabular-nums hover:bg-surface-active pointer-coarse:size-11", ringInset),
  selected: "rounded-chip bg-primary text-primary-text [&>button]:hover:bg-primary-hover [&>button]:hover:text-primary-text [&>button]:focus-visible:outline-primary-text",
  range_start: "rounded-chip bg-primary text-primary-text [&>button]:focus-visible:outline-primary-text",
  range_end: "rounded-chip bg-primary text-primary-text [&>button]:focus-visible:outline-primary-text",
  range_middle: "rounded-none bg-accent-soft text-accent-soft-text [&>button]:hover:bg-accent-soft",
  today: "[&>button]:font-semibold [&>button]:underline [&>button]:underline-offset-4",
  outside: "text-text-faint",
  disabled: "text-text-faint [&>button]:cursor-not-allowed [&>button]:hover:bg-transparent",
  hidden: "invisible",
  chevron: "fill-current",
};

const Chevron = ({ orientation }: { orientation?: string }) => (orientation === "left" ? <ChevronLeft {...iconProps} /> : <ChevronRight {...iconProps} />);

type Common = {
  /** What the date is: "Due date". Always visible. */
  label: string;
  optional?: boolean;
  description?: ReactNode;
  error?: ReactNode;
  /** The earliest and the latest date that can be chosen. */
  min?: Date;
  max?: Date;
  name?: string;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  /** Opens the calendar at first render. For showing it; people open it themselves. */
  defaultOpen?: boolean;
  /** Layout only. */
  className?: string;
};

const range = (min?: Date, max?: Date): Matcher[] => [...(min ? [{ before: min }] : []), ...(max ? [{ after: max }] : [])];

function Calendar_({ button, children, defaultOpen, label }: { button: string; children: ReactNode; defaultOpen?: boolean; label: string }) {
  return (
    <Popover.Root defaultOpen={defaultOpen}>
      <Popover.Trigger render={<Button iconOnly variant="ghost" size="sm" aria-label={button} className="mr-1" />}>
        <Calendar {...iconProps} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="end" sideOffset={6} className={positioner}>
          <Popover.Popup aria-label={label} className={cx(popup, popupMotion, "max-w-(--available-width) p-3 outline-none pointer-coarse:p-1")}>
            {children}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

const input = "min-w-0 flex-1 self-stretch bg-transparent px-3 text-body text-text tabular-nums outline-none placeholder:text-text-faint disabled:cursor-not-allowed";

function useDate(value: Date | null | undefined, defaultValue: Date | null | undefined, onValueChange?: (d: Date | null) => void) {
  const [own, setOwn] = useState<Date | null>(defaultValue ?? null);
  const date = value === undefined ? own : value;
  const [text, setText] = useState(date ? format(date, ISO) : "");
  const [problem, setProblem] = useState(false);
  const set = (next: Date | null) => {
    setOwn(next);
    setText(next ? format(next, ISO) : "");
    setProblem(false);
    onValueChange?.(next);
  };
  const commit = () => {
    if (!text.trim()) return set(null);
    const parsed = parse(text.trim(), ISO, new Date());
    if (isValid(parsed) && format(parsed, ISO) === text.trim()) set(parsed);
    else setProblem(true);
  };
  return { date, text, setText: (t: string) => (setText(t), setProblem(false)), problem, set, commit };
}

export type DatePickerProps = Common & {
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date | null) => void;
  /** Hides the calendar and keeps the typed field: for a date people know by heart, such as a birthday. */
  typedOnly?: boolean;
};

/** One date: type it as 2026-12-28, or pick it from a calendar. Both work from the keyboard. */
export function DatePicker({ label, optional, description, error, min, max, name, disabled, size = "lg", defaultOpen, className, value, defaultValue, onValueChange, typedOnly }: DatePickerProps) {
  const d = useDate(value, defaultValue, onValueChange);
  const shown = error ?? (d.problem ? hint : null);
  return (
    <Field.Root data-kit="DatePicker" invalid={Boolean(shown)} disabled={disabled} className={cx("group/field flex min-w-0 flex-col gap-2", className)}>
      <Field.Label className={fieldLabel}>
        {label}
        {optional ? <span className="font-normal text-text-muted"> (optional)</span> : null}
      </Field.Label>
      <div className={cx(fieldBox, fieldHeight[size], "group-data-[invalid]/field:border-error pointer-coarse:min-h-12")}>
        <Field.Control
          name={name}
          inputMode="numeric"
          autoComplete="off"
          placeholder="YYYY-MM-DD"
          value={d.text}
          onChange={(e) => d.setText(e.target.value)}
          onBlur={d.commit}
          onKeyDown={(e) => e.key === "Enter" && d.commit()}
          className={input}
        />
        {typedOnly ? null : (
          <Calendar_ button={`Choose ${label.toLowerCase()}`} label={`Calendar for ${label.toLowerCase()}`} defaultOpen={defaultOpen}>
            <DayPicker mode="single" selected={d.date ?? undefined} onSelect={(next) => d.set(next ?? null)} defaultMonth={d.date ?? undefined} disabled={range(min, max)} components={{ Chevron }} classNames={days} />
          </Calendar_>
        )}
      </div>
      {shown ? (
        <Field.Error match className={fieldError}>
          {shown}
        </Field.Error>
      ) : description ? (
        <Field.Description className={fieldHelp}>{description}</Field.Description>
      ) : null}
    </Field.Root>
  );
}

export type DateRangePickerProps = Common & {
  value?: { from?: Date; to?: Date };
  defaultValue?: { from?: Date; to?: Date };
  onValueChange?: (range: { from?: Date; to?: Date }) => void;
};

/** A start and an end date: type each, or pick both from one calendar. The end cannot come before the start. */
export function DateRangePicker({ label, optional, description, error, min, max, disabled, size = "lg", defaultOpen, className, value, defaultValue, onValueChange }: DateRangePickerProps) {
  const [own, setOwn] = useState<{ from?: Date; to?: Date }>(defaultValue ?? {});
  const current = value ?? own;
  const [from, setFrom] = useState(current.from ? format(current.from, ISO) : "");
  const [to, setTo] = useState(current.to ? format(current.to, ISO) : "");
  const [problem, setProblem] = useState<string | null>(null);
  const id = useId();
  const set = (next: { from?: Date; to?: Date }) => {
    setOwn(next);
    setFrom(next.from ? format(next.from, ISO) : "");
    setTo(next.to ? format(next.to, ISO) : "");
    setProblem(null);
    onValueChange?.(next);
  };
  const commit = () => {
    const f = from.trim() ? parse(from.trim(), ISO, new Date()) : undefined;
    const t = to.trim() ? parse(to.trim(), ISO, new Date()) : undefined;
    if ((f && !isValid(f)) || (t && !isValid(t))) return setProblem(hint);
    if (f && t && t < f) return setProblem("The end date is before the start date. Pick an end date on or after it.");
    set({ from: f, to: t });
  };
  const shown = error ?? problem;
  const cell = cx(input, "px-3");
  return (
    <Fieldset.Root data-kit="DateRangePicker" disabled={disabled} className={cx("group/field flex min-w-0 flex-col gap-2", className)} data-invalid={shown ? "" : undefined}>
      <Fieldset.Legend className={fieldLabel}>
        {label}
        {optional ? <span className="font-normal text-text-muted"> (optional)</span> : null}
      </Fieldset.Legend>
      <div className={cx(fieldBox, fieldHeight[size], "group-data-[invalid]/field:border-error pointer-coarse:min-h-12")}>
        <input aria-label={`${label}, from`} aria-describedby={shown || description ? id : undefined} inputMode="numeric" autoComplete="off" placeholder="YYYY-MM-DD" value={from} onChange={(e) => (setFrom(e.target.value), setProblem(null))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} className={cell} disabled={disabled} />
        <span aria-hidden="true" className="text-text-muted">
          –
        </span>
        <input aria-label={`${label}, to`} aria-describedby={shown || description ? id : undefined} inputMode="numeric" autoComplete="off" placeholder="YYYY-MM-DD" value={to} onChange={(e) => (setTo(e.target.value), setProblem(null))} onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} className={cell} disabled={disabled} />
        <Calendar_ button={`Choose ${label.toLowerCase()}`} label={`Calendar for ${label.toLowerCase()}`} defaultOpen={defaultOpen}>
          <DayPicker mode="range" selected={current.from || current.to ? ({ from: current.from, to: current.to } as DateRange) : undefined} onSelect={(next) => set({ from: next?.from, to: next?.to })} defaultMonth={current.from} disabled={range(min, max)} components={{ Chevron }} classNames={days} />
        </Calendar_>
      </div>
      {shown ? (
        <p id={id} role="alert" className={fieldError}>
          {shown}
        </p>
      ) : description ? (
        <p id={id} className={fieldHelp}>
          {description}
        </p>
      ) : null}
    </Fieldset.Root>
  );
}
