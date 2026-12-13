"use client";

import { Button } from "../../components/basic/Button";
import { Progress } from "../../components/basic/Progress";
import { Skeleton } from "../../components/basic/Skeleton";
import { TextLink } from "../../components/basic/TextLink";
import { Steps } from "../../components/data/Steps";
import { EmptyState } from "../../components/feedback/EmptyState";
import { InlineAlert } from "../../components/feedback/InlineAlert";
import { iconProps, Plus } from "../../components/lib/icons";
import { Container } from "../../components/structure/Layout";
import { PageHeader } from "../../components/structure/PageHeader";
import { SectionHeader } from "../../components/structure/SectionHeader";
import { fill } from "../screen-state";
import type { FirstRunCopy, FirstRunState } from "./contract";

// Written for React 19 and Tailwind CSS 4.3. The home of a product with no data yet, in the AppShell's canvas: the
// title stays a noun, the first action sits where the data will appear, the setup progress is beside it, and the
// blocks still to come keep their frames with one sentence each.

export type FirstRunProps = {
  copy: FirstRunCopy;
  state: FirstRunState;
  onCreate?: () => void;
  onRetry?: () => void;
};

const panel = "flex min-w-0 flex-col gap-4 rounded-panel border border-border bg-surface p-(--card-pad)";

export function FirstRun({ copy, state, onCreate, onRetry }: FirstRunProps) {
  const data = state.status === "ready" ? state.data : null;
  const total = data?.steps.length ?? 0;
  const done = data?.steps.filter((s) => s.status === "done").length ?? 0;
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
            <div className="grid min-w-0 grid-cols-1 gap-(--gap) desktop:grid-cols-3">
              <section aria-label={copy.empty.title} className={`${panel} justify-center desktop:col-span-2`}>
                <EmptyState
                  variant="illustrated"
                  drawing="file"
                  title={copy.empty.title}
                  description={copy.empty.description}
                  action={
                    <Button variant="primary" onClick={onCreate}>
                      <Plus {...iconProps} />
                      {copy.empty.action}
                    </Button>
                  }
                  secondary={<TextLink variant="standalone" href={copy.empty.secondaryHref}>{copy.empty.secondary}</TextLink>}
                />
              </section>
              <section aria-label={copy.setup.title} className={panel}>
                <SectionHeader title={copy.setup.title} action={<TextLink variant="standalone" href={copy.setup.href}>{copy.setup.all}</TextLink>} />
                {data ? (
                  <>
                    <Progress label={copy.setup.title} value={done} max={Math.max(total, 1)} ends={[fill(copy.setup.progress, { done: String(done), total: String(total) }), `${Math.round((done / Math.max(total, 1)) * 100)}%`]} />
                    <Steps label={copy.setup.title} steps={data.steps.map((s) => ({ id: s.id, title: s.title, status: s.status }))} />
                  </>
                ) : (
                  // the loaded card's shape at a fixed height in any density: the progress bar, then four steps
                  <div className="flex flex-col gap-4">
                    <Skeleton />
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className="flex h-10 items-center gap-3">
                        <Skeleton shape="circle" width="auto" />
                        <Skeleton width="half" />
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
            <div className="grid min-w-0 grid-cols-1 gap-(--gap) tablet:grid-cols-2">
              {copy.later.map((block) => (
                <section key={block.title} aria-label={block.title} className={panel}>
                  <SectionHeader title={block.title} />
                  <EmptyState variant="inline" title={block.description.replace(/\.$/, "")} />
                </section>
              ))}
            </div>
          </>
        )}
      </div>
    </Container>
  );
}
