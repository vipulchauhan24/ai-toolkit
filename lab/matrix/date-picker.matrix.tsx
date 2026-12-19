import { DatePicker, DateRangePicker } from "@kit/components/basic/DatePicker";
import { Over, overKind, Section } from "./ui";

const column = "grid w-full grid-cols-1 gap-4 tablet:grid-cols-2";
const due = new Date(2026, 11, 28);

export default function DatePickerMatrix({ open }: { open?: string }) {
  const over = overKind(open);
  if (over) {
    return (
      <Section title={`Popup open inside a ${over}`} note={`Opened for the check: the popup shows over the ${over} and its scrim.`}>
        <Over kind={over}>
          <div className="min-h-80">
            <DatePicker label="Due date" defaultValue={due} defaultOpen />
          </div>
        </Over>
      </Section>
    );
  }
  if (open === "single") {
    return (
      <Section title="Open calendar" note="Opened for the check, with room below it.">
        <div className="min-h-96 max-w-form">
          <DatePicker label="Due date" defaultValue={due} defaultOpen />
        </div>
      </Section>
    );
  }
  if (open === "range") {
    return (
      <Section title="Open range calendar" note="Opened for the check, with room below it.">
        <div className="min-h-96 max-w-form">
          <DateRangePicker label="Period" defaultValue={{ from: new Date(2026, 11, 7), to: new Date(2026, 11, 18) }} defaultOpen />
        </div>
      </Section>
    );
  }
  return (
    <>
      <Section title="One date" note="Type it as 2026-12-28 or pick it. Dates are ISO where they are compared.">
        <div className={column}>
          <DatePicker label="Due date" defaultValue={due} description="Invoices are due on this date." name="due" />
          <DatePicker label="Issued" optional />
          <DatePicker label="Due date" defaultValue={due} error="The due date is before the issue date. Pick a later one." />
          <DatePicker label="Due date" defaultValue={due} disabled />
          <DatePicker label="Birthday" typedOnly description="Typed only: a date people know by heart." />
          <DatePicker label="Pick up" min={new Date(2026, 11, 1)} max={new Date(2026, 11, 31)} defaultValue={due} description="December only." />
        </div>
      </Section>
      <Section title="A range" note="Type each end, or pick both from one calendar.">
        <div className={column}>
          <DateRangePicker label="Period" defaultValue={{ from: new Date(2026, 11, 7), to: new Date(2026, 11, 18) }} description="Reports cover these days." />
          <DateRangePicker label="Period" />
        </div>
      </Section>
    </>
  );
}
