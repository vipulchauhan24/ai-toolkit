import { Skeleton, Spinner } from "@kit/components/basic/Skeleton";
import { Case, Row, Section } from "./ui";

export default function SkeletonMatrix() {
  return (
    <>
      <Section title="Skeleton" note="A flat bar at the real size of the value. No shimmer. Labels and headers show at once.">
        <div className="flex max-w-reading flex-col gap-4" aria-busy="true">
          <Case label="a figure and its label">
            <span className="text-meta text-text-muted">Received this week</span>
            <Skeleton shape="figure" width="third" />
          </Case>
          <Case label="lines of text">
            <Skeleton width="full" />
            <Skeleton width="three-quarters" />
            <Skeleton width="half" />
          </Case>
          <Case label="rows">
            <Skeleton shape="row" />
            <Skeleton shape="row" />
          </Case>
          <Case label="a block and a circle">
            <Row>
              <Skeleton shape="circle" width="auto" />
              <Skeleton shape="block" width="half" />
            </Row>
          </Case>
        </div>
      </Section>
      <Section title="Spinner" note="For a wait with no known shape.">
        <Row>
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" label="Saving" />
        </Row>
      </Section>
    </>
  );
}
