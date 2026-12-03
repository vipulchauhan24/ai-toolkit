import { cx } from "./cx";

type VariantMap = Record<string, Record<string, string>>;

type Choice<V extends VariantMap> = { [K in keyof V]?: keyof V[K] };

/**
 * A typed list of variants and sizes mapped to classes in one place. A component calls the result with the choices
 * it was given; a choice it was not given falls back to its default. The class names are written out in full so
 * Tailwind can find them.
 */
export function variants<V extends VariantMap>(config: { base: string; variants: V; defaults: { [K in keyof V]: keyof V[K] } }) {
  return (choice: Choice<V> = {}): string => {
    const picked = Object.keys(config.variants).map((name) => {
      const value = (choice[name] ?? config.defaults[name]) as string;
      return config.variants[name]?.[value];
    });
    return cx(config.base, ...picked);
  };
}
