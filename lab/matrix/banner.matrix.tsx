import { Button } from "@kit/components/basic/Button";
import { Banner } from "@kit/components/feedback/Banner";
import { Case, Section } from "./ui";

export default function BannerMatrix() {
  return (
    <>
      <Section title="Blocking banner" note="A full-width strip above the app shell while the whole product is limited. It cannot be dismissed; it goes when the cause does.">
        <div className="flex flex-col gap-4">
          <Case label="offline">
            <Banner kind="offline" />
          </Case>
          <Case label="read only">
            <Banner kind="read-only" />
          </Case>
          <Case label="trial ended, with the way out">
            <Banner kind="trial-ended" action={<Button size="sm" variant="primary">Choose a plan</Button>} />
          </Case>
          <Case label="maintenance">
            <Banner kind="maintenance">Maintenance runs until 06:00 UTC. Saving is paused; everything else works.</Banner>
          </Case>
        </div>
      </Section>
    </>
  );
}
