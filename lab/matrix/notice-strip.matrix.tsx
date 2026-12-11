import { TextLink } from "@kit/components/basic/TextLink";
import { NoticeStrip } from "@kit/components/feedback/NoticeStrip";
import { Case, Section } from "./ui";

export default function NoticeStripMatrix() {
  return (
    <>
      <Section title="Notice strip" note="One line about the page or section it heads: a soft tint, an icon, the words, one action, and a close when it can be dismissed.">
        <div className="flex flex-col gap-4">
          <Case label="info, dismissible">
            <NoticeStrip dismissible action={<TextLink variant="standalone" href="#exports">See exports</TextLink>}>
              Exports run at 02:00. Today&apos;s has not run yet.
            </NoticeStrip>
          </Case>
          <Case label="warning">
            <NoticeStrip tone="warning" action={<TextLink variant="standalone" href="#bank">Update bank details</TextLink>}>
              Payouts pause on 18 December unless your bank details are confirmed.
            </NoticeStrip>
          </Case>
          <Case label="neutral, a snapshot">
            <NoticeStrip tone="neutral">These figures are a snapshot from 1 December and do not refresh.</NoticeStrip>
          </Case>
        </div>
      </Section>
    </>
  );
}
