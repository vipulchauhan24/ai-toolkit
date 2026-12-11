"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Dialog } from "@base-ui/react/dialog";
import { useEffect, useState, type ReactNode } from "react";
import { cx } from "../lib/cx";
import { iconProps, Search } from "../lib/icons";
import { dialogBackdrop, listItem } from "../lib/styles";
import { Kbd } from "../basic/Kbd";

// Written for @base-ui/react 1.9, React 19 and Tailwind CSS 4.3.

export type CommandItem = {
  value: string;
  /** What it does, in words a person would type: "Create invoice". */
  label: string;
  icon?: ReactNode;
  /** The shortcut of the action, shown at the right: ["G", "I"]. */
  shortcut?: string[];
};

export type CommandGroup = {
  /** The heading: "Actions", "Go to". */
  value: string;
  items: CommandItem[];
};

export type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: CommandGroup[];
  /** Shown first, under "Recent", while nothing is typed. */
  recent?: CommandItem[];
  /** Runs when an item is chosen. The palette closes after it. */
  onSelect: (item: CommandItem) => void;
  /** Names the palette for screen readers. */
  label?: string;
  placeholder?: string;
  emptyText?: string;
  /** Opens and closes it from anywhere with Ctrl+K or Cmd+K. On by default. */
  hotkey?: boolean;
};

/** Search and actions in one window, from the keyboard: type, arrow to an item, Enter. Escape closes it. */
export function CommandPalette({ open, onOpenChange, groups, recent, onSelect, label = "Command palette", placeholder = "Type a command or search", emptyText = "No results", hotkey = true }: CommandPaletteProps) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!hotkey) return;
    const toggle = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", toggle);
    return () => window.removeEventListener("keydown", toggle);
  }, [hotkey, open, onOpenChange]);

  const items: CommandGroup[] = query === "" && recent?.length ? [{ value: "Recent", items: recent }, ...groups] : groups;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setQuery("");
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className={dialogBackdrop} />
        <Dialog.Viewport className="fixed inset-0 z-(--layer-dialog) flex items-start justify-center overflow-y-auto p-4 pt-16 tablet:pt-24">
          <Dialog.Popup
            data-kit="CommandPalette"
            className="flex max-h-full w-full max-w-136 flex-col overflow-hidden rounded-panel border border-border bg-surface text-body text-text shadow-overlay outline-none transition-[opacity,transform] duration-(--motion-duration-modal) ease-out-strong data-[starting-style]:scale-(--motion-scale-popup-from) data-[starting-style]:opacity-0 data-[ending-style]:opacity-0"
          >
            <Dialog.Title className="sr-only">{label}</Dialog.Title>
            <Combobox.Root
              inline
              open
              autoHighlight
              items={items}
              value={null}
              inputValue={query}
              onInputValueChange={setQuery}
              onValueChange={(item: CommandItem | null) => {
                if (!item) return;
                onSelect(item);
                onOpenChange(false);
                setQuery("");
              }}
            >
              <div className="flex flex-none items-center gap-2 border-b border-border px-4 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-focus">
                <Search {...iconProps} className="flex-none text-text-muted" />
                <Combobox.Input aria-label={label} placeholder={placeholder} className="h-12 min-w-0 flex-1 bg-transparent text-body text-text outline-none placeholder:text-text-faint" />
              </div>
              <Combobox.Empty className="px-4 py-6 text-center text-body text-text-muted empty:hidden">{emptyText}</Combobox.Empty>
              <Combobox.List className="max-h-80 overflow-y-auto p-2 outline-none empty:hidden">
                {(group: CommandGroup) => (
                  <Combobox.Group key={group.value} items={group.items} className="flex flex-col pb-1">
                    <Combobox.GroupLabel className="px-2 py-1.5 text-meta font-medium text-text-muted">{group.value}</Combobox.GroupLabel>
                    <Combobox.Collection>
                      {(item: CommandItem) => (
                        <Combobox.Item key={item.value} value={item} className={cx(listItem, "pointer-coarse:min-h-11")}>
                          {item.icon ? <span className="flex size-4 flex-none items-center justify-center text-text-muted">{item.icon}</span> : null}
                          <span className="min-w-0 flex-1 truncate">{item.label}</span>
                          {item.shortcut ? <Kbd keys={item.shortcut} className="pointer-coarse:hidden" /> : null}
                        </Combobox.Item>
                      )}
                    </Combobox.Collection>
                  </Combobox.Group>
                )}
              </Combobox.List>
            </Combobox.Root>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
