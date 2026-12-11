// Class strings that several components share, so a popup, a list item or a field box looks the same wherever it is
// used. Written in full so Tailwind can find them. Roles and tokens only: no raw colour, size or radius.

/** The keyboard focus ring: 2px, in the focus role, 2px outside the control. Never `outline-none` with it. */
export const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

/** The same ring drawn inside the control, for a control that fills its container. */
export const ringInset = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus";

/** A floating panel: a menu, a popover, a select list. */
export const popup = "rounded-panel border border-border bg-surface text-body text-text shadow-floating";

/** A popup grows from its anchor and fades. Reduced motion removes the scale (the motion token goes to 1). */
export const popupMotion =
  "origin-(--transform-origin) transition-[opacity,transform] duration-(--motion-duration-popup) ease-out-strong data-[starting-style]:scale-(--motion-scale-popup-from) data-[starting-style]:opacity-0 data-[ending-style]:scale-(--motion-scale-popup-from) data-[ending-style]:opacity-0";

/** The positioner that carries a popup: it sits on the popover layer. */
export const positioner = "z-(--layer-popover) outline-none";

/** A row of a menu, a select list or a combobox list. */
export const listItem =
  "flex cursor-default select-none items-center gap-2 rounded-chip px-2 h-(--control-h-md) text-body text-text data-[highlighted]:bg-surface-active data-[disabled]:cursor-not-allowed data-[disabled]:text-text-faint focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus pointer-coarse:min-h-11";

/** The box of a field that is not a plain input: a select trigger, a number field, a date field. */
export const fieldBox =
  "flex w-full items-center rounded-field border border-border-control bg-surface text-body text-text transition-[border-color] duration-(--motion-duration-color) ease-hover focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-focus data-[disabled]:cursor-not-allowed data-[disabled]:border-border data-[disabled]:bg-surface-raised data-[disabled]:text-text-faint";

/** Field heights by size, the same as buttons: 40px for forms, 34px for toolbars, 28px for dense rows. */
export const fieldHeight = { sm: "h-(--control-h-sm)", md: "h-(--control-h-md)", lg: "h-(--control-h-lg)" } as const;

/** The label above a field. */
export const fieldLabel = "text-body font-medium text-text";

/** The line of help under a field, and the error that replaces it. */
export const fieldHelp = "text-meta text-text-muted";
export const fieldError = "text-meta text-error";

/** The dimmed layer behind a dialog or a sheet, and the box that centres a dialog, and the dialog's own panel. */
export const dialogBackdrop =
  "fixed inset-0 z-(--layer-overlay) bg-scrim/50 transition-opacity duration-(--motion-duration-modal) ease-out-strong data-[starting-style]:opacity-0 data-[ending-style]:opacity-0";
export const dialogViewport = "fixed inset-0 z-(--layer-dialog) flex items-center justify-center overflow-y-auto p-4";
export const dialogPanel =
  "flex max-h-full w-full flex-col gap-4 rounded-panel border border-border bg-surface p-6 text-body text-text shadow-overlay outline-none transition-[opacity,transform] duration-(--motion-duration-modal) ease-out-strong data-[starting-style]:scale-(--motion-scale-modal-from) data-[starting-style]:opacity-0 data-[ending-style]:scale-(--motion-scale-modal-from) data-[ending-style]:opacity-0";
