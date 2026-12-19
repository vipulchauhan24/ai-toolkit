"use client";

import { Toast as BaseToast } from "@base-ui/react/toast";
import type { ReactNode } from "react";
import { cx } from "../lib/cx";
import { CircleCheck, CircleX, iconProps, Info, X } from "../lib/icons";
import { popup, ring } from "../lib/styles";
import { Button } from "./Button";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type ToastKind = "success" | "error" | "info";
type Kind = ToastKind;
const icon = { success: [CircleCheck, "text-success"], error: [CircleX, "text-error"], info: [Info, "text-info"] } as const;

export type ToastOptions = {
  /** What happened, in a few words: "Draft saved". */
  title: string;
  /** One line more, if it helps: what to do, or what was affected. */
  description?: string;
  /** A button inside the toast: "Retry" on an error, "Undo" after a delete. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds before it goes. 0 keeps it until it is closed. Errors stay longer by default. */
  timeout?: number;
};

/** What `update` changes of a toast that is showing. Anything left out stays as it is. */
export type ToastUpdate = Omit<Partial<ToastOptions>, "action"> & {
  /** Changes how it looks and what it announces: a task that was working is now done (`success`) or failed (`error`). */
  kind?: Kind;
  /** A new button, or `null` to take the button away. */
  action?: ToastOptions["action"] | null;
};

function ToastList() {
  const { toasts } = BaseToast.useToastManager();
  return toasts.map((toast) => {
    const kind = (toast.type as Kind | undefined) ?? "info";
    const [Icon, tone] = icon[kind];
    return (
      <BaseToast.Root
        key={toast.id}
        toast={toast}
        className={cx(
          popup,
          "relative flex w-full items-start gap-3 p-3 transition-[opacity,transform] duration-(--motion-duration-toast) ease-out-strong data-[starting-style]:translate-y-2 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
          // past the limit of three the older toasts are hidden, but one that does not time out (a task that is still running, a result
          // that waits for a click) stays in view: it would otherwise go behind newer ones with no way to reach it
          toast.timeout !== 0 && "data-[limited]:hidden",
        )}
      >
        <Icon {...iconProps} className={cx("mt-0.5 flex-none", tone)} />
        <BaseToast.Content className="flex min-w-0 flex-1 flex-col gap-1">
          <BaseToast.Title className="text-body font-medium text-text" />
          <BaseToast.Description className="text-meta text-text-muted" />
          {toast.actionProps ? <BaseToast.Action render={<Button size="sm" className="mt-1 self-start" />} /> : null}
        </BaseToast.Content>
        <BaseToast.Close render={<Button iconOnly variant="ghost" size="sm" aria-label="Dismiss" className={ring} />}>
          <X {...iconProps} />
        </BaseToast.Close>
      </BaseToast.Root>
    );
  });
}

/**
 * Put once near the root of the app. It holds the toasts and draws them in the corner: the lower right on a desktop,
 * the full width at the bottom on a phone.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <BaseToast.Provider limit={3}>
      {children}
      <BaseToast.Portal>
        <BaseToast.Viewport data-kit="ToastProvider" className="fixed inset-x-4 bottom-4 z-(--layer-toast) flex flex-col gap-2 tablet:left-auto tablet:w-96">
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

/**
 * Toasts, from anywhere under a ToastProvider: `toast.success({ title: "Draft saved" })`. Each of success, error and info returns
 * the toast's id. `update(id, ...)` changes a toast that is showing, in place: a task that takes time starts as a toast with
 * `timeout: 0` and is updated when it is done, with the button that gets the result.
 */
export function useToast() {
  const manager = BaseToast.useToastManager();
  const show = (type: Kind, { title, description, action, timeout }: ToastOptions): string =>
    manager.add({
      type,
      title,
      description,
      timeout: timeout ?? (type === "error" ? 10000 : 5000),
      actionProps: action ? { children: action.label, onClick: action.onClick } : undefined,
    });
  const update = (id: string, { kind, title, description, action, timeout }: ToastUpdate) =>
    manager.update(id, {
      ...(kind ? { type: kind } : {}),
      ...(title !== undefined ? { title } : {}),
      ...(description !== undefined ? { description } : {}),
      ...(action !== undefined ? { actionProps: action ? { children: action.label, onClick: action.onClick } : undefined } : {}),
      // a new kind starts its own clock unless the caller says how long it stays: pass 0 to keep a toast that holds a result
      ...(timeout !== undefined ? { timeout } : kind ? { timeout: kind === "error" ? 10000 : 5000 } : {}),
    });
  return {
    success: (o: ToastOptions) => show("success", o),
    error: (o: ToastOptions) => show("error", o),
    info: (o: ToastOptions) => show("info", o),
    update,
    close: (id?: string) => manager.close(id),
  };
}
