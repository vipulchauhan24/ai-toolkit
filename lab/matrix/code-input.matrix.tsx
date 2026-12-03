import { CodeInput } from "@kit/components/basic/CodeInput";
import { Section } from "./ui";

export default function CodeInputMatrix() {
  return (
    <>
      <Section title="Six digits" note="Typing moves on, backspace goes back, pasting fills every slot.">
        <div className="max-w-form">
          <CodeInput label="Verification code" description="Enter the 6 digits from your authenticator app." name="code" />
        </div>
      </Section>
      <Section title="Filled, error and disabled">
        <div className="flex max-w-form flex-col gap-6">
          <CodeInput label="Verification code" defaultValue="428" name="partial" />
          <CodeInput label="Verification code" defaultValue="428193" error="That code is not right, or it has expired. Check the app and try again." name="bad" />
          <CodeInput label="Verification code" disabled />
          <CodeInput label="Recovery code" length={8} type="alphanumeric" />
        </div>
      </Section>
    </>
  );
}
