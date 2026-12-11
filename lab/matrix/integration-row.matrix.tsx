"use client";

import { IntegrationRow } from "@kit/components/data/IntegrationRow";
import { Section } from "./ui";

const none = () => undefined;

export default function IntegrationRowMatrix() {
  return (
    <>
      <Section title="Integration row" note="The product's real mark (here an identity tile stands in), what connecting does, its state and the one action that state needs. Disconnect sits in a menu and is confirmed by the screen.">
        <div className="flex flex-col divide-y divide-border-subtle rounded-panel border border-border bg-surface px-(--card-pad)">
          <IntegrationRow name="Slack" description="Post a message to a channel when an invoice is paid." status="connected" detail="Connected as #finance" onConfigure={none} onDisconnect={none} />
          <IntegrationRow name="QuickBooks" description="Copy paid invoices to your books every night." status="error" detail="The access token expired on 3 Dec. Reconnect to resume syncing." onConnect={none} onDisconnect={none} />
          <IntegrationRow name="Google Drive" description="Save a PDF of every invoice to a folder." status="available" onConnect={none} />
          <IntegrationRow name="Zapier" description="Start a Zap when an invoice changes status." status="connecting" onConnect={none} />
        </div>
      </Section>
    </>
  );
}
