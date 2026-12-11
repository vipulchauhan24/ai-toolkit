import { Button } from "@kit/components/basic/Button";
import { Steps } from "@kit/components/data/Steps";
import { Case, Section } from "./ui";

export default function StepsMatrix() {
  return (
    <>
      <Section title="Steps" note="Each step's state in a mark and a word: done, the current one named for screen readers, what is left in grey, a failure with its way out.">
        <div className="grid grid-cols-1 gap-8">
          <Case label="vertical, a checklist">
            <Steps
              label="Set up payouts"
              steps={[
                { id: "s1", title: "Add your business details", status: "done", meta: "2 min" },
                { id: "s2", title: "Connect a bank account", status: "done", meta: "4 min" },
                { id: "s3", title: "Verify your identity", description: "Upload a photo ID. It takes about two minutes and is checked within a day.", status: "current", action: <Button size="sm" variant="primary">Upload ID</Button> },
                { id: "s4", title: "Send your first invoice", status: "upcoming" },
              ]}
            />
          </Case>
          <Case label="vertical, a run that failed">
            <Steps
              label="Nightly export"
              steps={[
                { id: "r1", title: "Collect invoices", status: "done", meta: "02:00:04" },
                { id: "r2", title: "Write the CSV", status: "error", description: "The storage bucket refused the upload: access denied.", meta: "02:00:11", action: <Button size="sm">Retry export</Button> },
                { id: "r3", title: "Email the report", status: "upcoming" },
              ]}
            />
          </Case>
          <Case label="horizontal, a create flow">
            <Steps
              label="New invoice"
              orientation="horizontal"
              steps={[
                { id: "h1", title: "Customer", status: "done" },
                { id: "h2", title: "Items", status: "current" },
                { id: "h3", title: "Review and send", status: "upcoming" },
              ]}
            />
          </Case>
        </div>
      </Section>
    </>
  );
}
