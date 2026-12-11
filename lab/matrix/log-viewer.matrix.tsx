"use client";

import { LogViewer, type LogLine } from "@kit/components/data/LogViewer";
import { Case, Section } from "./ui";

const texts: [LogLine["level"], string][] = [
  ["info", "Starting nightly export for 1,284 invoices"],
  ["debug", "Using bucket exports-eu-1, prefix 2026/12/11/"],
  ["info", "Fetched page 1 of 13 (100 invoices)"],
  ["info", "Fetched page 2 of 13 (100 invoices)"],
  ["warn", "Invoice INV-4790 has no customer email; skipped from the report"],
  ["info", "Fetched page 3 of 13 (100 invoices)"],
  ["info", "Fetched page 4 of 13 (100 invoices)"],
  ["error", "Upload failed: 403 AccessDenied on exports-eu-1/2026/12/11/invoices.csv"],
  ["info", "Retrying in 30 s (attempt 2 of 3)"],
];

const lines: LogLine[] = Array.from({ length: 27 }, (_, i) => {
  const [level, text] = texts[i % texts.length]!;
  return { id: `l${i}`, time: `02:00:${String(i * 2).padStart(2, "0")}.${String((i * 137) % 1000).padStart(3, "0")}`, level, text };
});

export default function LogViewerMatrix() {
  return (
    <>
      <Section title="Log viewer" note="Time, level and text in the mono face. Filter by level; it follows new lines until you scroll up, then offers Jump to latest.">
        <div className="grid grid-cols-1 gap-8">
          <Case label="live">
            <LogViewer label="Export log" lines={lines} live height={280} />
          </Case>
          <Case label="no output yet">
            <LogViewer label="Build log" lines={[]} height={120} />
          </Case>
        </div>
      </Section>
    </>
  );
}
