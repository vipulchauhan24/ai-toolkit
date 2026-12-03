"use client";

import { useEffect, useRef } from "react";
import { Button } from "@kit/components/basic/Button";
import { ToastProvider, useToast } from "@kit/components/basic/Toast";
import { Row, Section } from "./ui";

function Buttons({ open }: { open?: string }) {
  const toast = useToast();
  const shown = useRef(false);
  useEffect(() => {
    if (open !== "toasts" || shown.current) return; // in development React runs an effect twice: show them once
    shown.current = true;
    toast.success({ title: "Draft saved", timeout: 0 });
    toast.error({ title: "Could not save the draft", description: "Your work is safe in this browser. Check your connection and try again.", action: { label: "Retry", onClick: () => {} }, timeout: 0 });
    toast.info({ title: "Draft deleted", action: { label: "Undo", onClick: () => {} }, timeout: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  return (
    <Row>
      <Button onClick={() => toast.success({ title: "Draft saved" })}>Success</Button>
      <Button onClick={() => toast.error({ title: "Could not save the draft", description: "Check your connection and try again.", action: { label: "Retry", onClick: () => {} } })}>Error with retry</Button>
      <Button onClick={() => toast.info({ title: "Draft deleted", action: { label: "Undo", onClick: () => {} } })}>With undo</Button>
    </Row>
  );
}

export default function ToastMatrix({ open }: { open?: string }) {
  return (
    <ToastProvider>
      <Section title="Toasts" note="A short report of what just happened. Errors stay longer and offer a retry; a delete offers undo. They stack in the corner, three at most.">
        <Buttons open={open} />
      </Section>
    </ToastProvider>
  );
}
