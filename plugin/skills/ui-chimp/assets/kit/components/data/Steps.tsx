import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { Check, iconProps, X } from "../lib/icons";

// Written for React 19 and Tailwind CSS 4.3. No client code: it works in a server component.

export type Step = {
  /** A stable key. */
  id: string;
  /** What the step is, as a short noun phrase or a verb: "Connect your bank". */
  title: string;
  /** One line on what it involves or what came of it. */
  description?: ReactNode;
  status: "done" | "current" | "upcoming" | "error";
  /** When it happened or how long it took, at the right: "4:09 PM", "2 min". */
  meta?: ReactNode;
  /** The one thing to do on this step: a Button on the current step, "Retry" on a failed one. */
  action?: ReactNode;
};

export type StepsProps = {
  /** What the steps lead to, for a screen reader: "Set up payouts". */
  label: string;
  steps: Step[];
  /** "vertical": a timeline with descriptions (a checklist, a pipeline run). "horizontal": numbered steps across the top of a create flow. */
  orientation?: "vertical" | "horizontal";
  /** Layout only. */
  className?: string;
};

const word = { done: "Done", current: "Current step", upcoming: "Not started", error: "Failed" } as const;

function Marker({ step, index }: { step: Step; index: number }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "relative z-1 flex size-6 flex-none items-center justify-center rounded-full border text-meta font-medium tabular-nums",
        step.status === "done" && "border-primary bg-primary text-primary-text",
        step.status === "current" && "border-primary bg-surface text-text outline-2 outline-offset-2 outline-accent-soft",
        step.status === "upcoming" && "border-border-control bg-surface text-text-muted",
        step.status === "error" && "border-error bg-error text-error-text",
      )}
    >
      {step.status === "done" ? <Check {...iconProps} size={14} /> : step.status === "error" ? <X {...iconProps} size={14} /> : index + 1}
    </span>
  );
}

/** Progress through a flow: each step's state in a mark and a word, the current one named, what is left in grey. */
export function Steps({ label, steps, orientation = "vertical", className }: StepsProps) {
  if (orientation === "horizontal") {
    return (
      <nav data-kit="Steps" aria-label={label} className={className}>
        <ol className="m-0 flex list-none flex-wrap items-center gap-x-2 gap-y-3 p-0">
          {steps.map((step, i) => (
            <li key={step.id} aria-current={step.status === "current" ? "step" : undefined} className="flex items-center gap-2">
              <Marker step={step} index={i} />
              <span className={cx("text-body", step.status === "upcoming" ? "text-text-muted" : "font-medium text-text")}>
                {step.title}
                <span className="sr-only">, {word[step.status]}</span>
              </span>
              {i < steps.length - 1 ? <span aria-hidden="true" className="mx-1 h-px w-8 bg-border-control" /> : null}
            </li>
          ))}
        </ol>
      </nav>
    );
  }
  return (
    <ol data-kit="Steps" aria-label={label} className={cx("m-0 flex list-none flex-col p-0", className)}>
      {steps.map((step, i) => (
        <li key={step.id} aria-current={step.status === "current" ? "step" : undefined} className="relative flex gap-3 pb-6 last:pb-0">
          {i < steps.length - 1 ? (
            <span aria-hidden="true" className={cx("absolute top-7 bottom-1 left-3 w-px", step.status === "done" ? "bg-primary" : "bg-border-control")} />
          ) : null}
          <Marker step={step} index={i} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex min-h-6 flex-wrap items-center justify-between gap-x-3">
              <span className={cx("text-body", step.status === "upcoming" ? "text-text-muted" : "font-medium text-text", step.status === "error" && "text-error")}>
                {step.title}
                <span className="sr-only">, {word[step.status]}</span>
              </span>
              {step.meta ? <span className="text-meta tabular-nums text-text-muted">{step.meta}</span> : null}
            </div>
            {step.description ? <p className="m-0 text-body text-text-muted">{step.description}</p> : null}
            {step.action ? <div className="flex pt-1">{step.action}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
