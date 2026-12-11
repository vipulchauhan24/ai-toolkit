"use client";

import { Button } from "../../components/basic/Button";
import { Progress } from "../../components/basic/Progress";
import { Skeleton } from "../../components/basic/Skeleton";
import { TextLink } from "../../components/basic/TextLink";
import { Steps } from "../../components/data/Steps";
import { EmptyState } from "../../components/feedback/EmptyState";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { NoticeStrip } from "../../components/feedback/NoticeStrip";
import { CircleCheck, iconProps } from "../../components/lib/icons";
import { Container } from "../../components/structure/Layout";
import { PageHeader } from "../../components/structure/PageHeader";
import { fill } from "../screen-state";
import type { OnboardingCopy, OnboardingState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. An onboarding checklist in the AppShell's canvas: progress at its true
// ratio, the steps with the current one's action as the screen's one primary, and help beside them.

export type OnboardingProps = {
  copy: OnboardingCopy;
  state: OnboardingState;
  /** Called with a step's id when its action is pressed; links follow its href otherwise. */
  onStep?: (id: string) => void;
  onRetry?: () => void;
};

const panel = "flex min-w-0 flex-col gap-4 rounded-panel border border-border bg-surface p-(--card-pad)";

export function Onboarding({ copy, state, onStep, onRetry }: OnboardingProps) {
  const data = state.status === "ready" ? state.data : null;
  const total = data?.steps.length ?? 0;
  const done = data?.steps.filter((s) => s.status === "done").length ?? 0;
  const finished = data !== null && done === total;
  return (
    <Container size="page" className="py-8">
      <div className="flex flex-col gap-(--section-gap)">
        <PageHeader title={copy.title} description={copy.description} />
        {state.status === "error" ? (
          <InlineAlert tone="error" live title={state.message} action={onRetry ? <Button size="sm" onClick={onRetry}>Try again</Button> : undefined}>
            {state.lastGood ?? "Check your connection, then try again."}
          </InlineAlert>
        ) : (
          <>
            <NoticeStrip tone="neutral" action={<TextLink variant="standalone" href={copy.help.href}>{copy.help.link}</TextLink>}>
              <span className="font-medium">{copy.help.title}</span> {copy.help.description}
            </NoticeStrip>
            <section aria-label={copy.steps} className={panel}>
              {data ? <Progress label={copy.steps} value={done} max={Math.max(total, 1)} ends={[fill(copy.progress, { done: String(done), total: String(total) }), `${Math.round((done / Math.max(total, 1)) * 100)}%`]} /> : <Skeleton shape="row" />}
              {finished ? (
                <EmptyState icon={<CircleCheck {...iconProps} />} title={copy.finished.title} description={copy.finished.description} action={<Button variant="primary" onClick={() => onStep?.("finished")}>{copy.finished.action}</Button>} />
              ) : data ? (
                <Steps
                  label={copy.steps}
                  steps={data.steps.map((s) => ({
                    id: s.id,
                    title: s.title,
                    description: s.description,
                    status: s.status,
                    meta: s.meta,
                    action: s.status === "current" && s.action ? <Button variant="primary" onClick={() => onStep?.(s.id)}>{s.action}</Button> : undefined,
                  }))}
                />
              ) : (
                <div className="flex flex-col gap-6">{[0, 1, 2, 3].map((i) => <Skeleton key={i} shape="row" />)}</div>
              )}
            </section>
          </>
        )}
      </div>
    </Container>
  );
}
