import { DiffView } from "@kit/components/data/DiffView";
import { Section } from "./ui";

const before = `export const plans = {
  starter: { price: 0, seats: 1 },
  team: { price: 39, seats: 10 },
  business: { price: 99, seats: null },
};

export function priceFor(plan: keyof typeof plans, seats: number) {
  const p = plans[plan];
  return p.price * seats;
}

export const currency = "EUR";
export const vat = 0.21;
export const trialDays = 14;`;

const after = `export const plans = {
  starter: { price: 0, seats: 1 },
  team: { price: 49, seats: 10 },
  business: { price: 99, seats: null },
};

export function priceFor(plan: keyof typeof plans, seats: number) {
  const p = plans[plan];
  if (p.seats !== null && seats > p.seats) throw new Error("Too many seats for this plan");
  return p.price * seats;
}

export const currency = "EUR";
export const vat = 0.21;
export const trialDays = 30;`;

export default function DiffViewMatrix() {
  return (
    <>
      <Section title="Diff view" note="Removed lines on a red tint with a minus, added on a green tint with a plus, each read out as removed or added. Unchanged runs fold into a button.">
        <DiffView title="pricing.ts" language="ts" before={before} after={after} context={1} />
      </Section>
    </>
  );
}
