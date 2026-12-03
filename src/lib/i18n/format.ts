/**
 * Dictionary string helpers. Dictionary values are plain strings with `{name}`
 * placeholders (they must be serialisable to reach client components), and
 * plurals are `{ one, other }` pairs picked with Intl.PluralRules.
 */
import type { Locale } from "./locales";

export type PluralForms = { one: string; other: string };

export function fmt(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in vars ? String(vars[key]) : match));
}

const rules = new Map<Locale, Intl.PluralRules>();

export function plural(locale: Locale, n: number, forms: PluralForms, vars?: Record<string, string | number>): string {
  let rule = rules.get(locale);
  if (!rule) {
    rule = new Intl.PluralRules(locale);
    rules.set(locale, rule);
  }
  const form = rule.select(n) === "one" ? forms.one : forms.other;
  return fmt(form, { n, ...vars });
}
