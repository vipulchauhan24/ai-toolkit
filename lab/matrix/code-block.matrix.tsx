import { CodeBlock } from "@kit/components/data/CodeBlock";
import { Case, Section } from "./ui";

const ts = `import { createClient } from "@northwind/invoices";

// One client per server; the key is read from the environment
const client = createClient({ apiKey: process.env.INVOICES_KEY, retries: 3 });

export async function remind(id: string) {
  const invoice = await client.invoices.get(id);
  if (invoice.status === "overdue") await client.reminders.send(id, { channel: "email" });
  return invoice.total;
}`;

const json = `{
  "id": "inv_8Hq2Lx0",
  "status": "paid",
  "total": 4016.0,
  "reminders": null
}`;

export default function CodeBlockMatrix() {
  return (
    <>
      <Section title="Code block" note="A bar with the file name and a copy button, then the code in the mono face, coloured by the deal's roles. Line numbers from four lines; marked lines on the selection fill.">
        <div className="grid grid-cols-1 gap-8">
          <Case label="typescript, line numbers, a marked line">
            <CodeBlock code={ts} language="ts" title="remind.ts" marked={[8]} />
          </Case>
          <Case label="json response">
            <CodeBlock code={json} language="json" title="Response" />
          </Case>
          <Case label="shell, one line, no title">
            <CodeBlock code={`npm install @northwind/invoices  # adds the client`} language="bash" />
          </Case>
        </div>
      </Section>
    </>
  );
}
