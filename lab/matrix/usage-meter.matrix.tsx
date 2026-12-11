"use client";

import { TextLink } from "@kit/components/basic/TextLink";
import { UsageMeter } from "@kit/components/data/UsageMeter";
import { Case, Section } from "./ui";

const gb = (n: number) => `${n} GB`;

export default function UsageMeterMatrix() {
  return (
    <>
      <Section title="Usage meter" note="The reading, an 8px bar at the true ratio, and what happens near and at the limit. Unlimited plans draw no bar.">
        <div className="grid grid-cols-1 gap-4 tablet:grid-cols-2">
          <Case label="under">
            <UsageMeter label="Invoices this month" used={412} limit={1000} resets="Resets on 1 January" />
          </Case>
          <Case label="near the limit">
            <UsageMeter label="Storage" used={17.4} limit={20} format={gb} action={<TextLink variant="standalone" href="#plan">Upgrade plan</TextLink>} />
          </Case>
          <Case label="at the limit">
            <UsageMeter label="Team seats" used={10} limit={10} resets="Seats free up when a member leaves" action={<TextLink variant="standalone" href="#plan">Add seats</TextLink>} />
          </Case>
          <Case label="unlimited">
            <UsageMeter label="Customers" used={231} limit={null} />
          </Case>
        </div>
      </Section>
    </>
  );
}
