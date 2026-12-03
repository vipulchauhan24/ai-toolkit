export type ClassValue = string | false | null | undefined;

/** Joins class names, dropping the ones that are false or empty. */
export function cx(...parts: ClassValue[]): string {
  return parts.filter(Boolean).join(" ");
}
