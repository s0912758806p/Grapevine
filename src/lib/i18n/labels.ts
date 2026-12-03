/**
 * Looks up display text for data that is stored as stable keys: board slugs,
 * level numbers, badge ids, job facts and meetup cities. The data layer keeps
 * the keys (they're cached and shared by both languages); these helpers turn
 * them into words at render time.
 */
import type { Thread } from "@/lib/forum/types";
import type { BoardSlug, Dictionary } from "./dict";

export type BoardText = { name: string; hint: string; description: string; rules: readonly string[]; mirrorLabel?: string };

export function boardText(dict: Dictionary, slug: string): BoardText {
  const text = dict.boards[slug as BoardSlug] as BoardText | undefined;
  if (!text) throw new Error(`No dictionary text for board: ${slug}`);
  return text;
}

type Job = NonNullable<Thread["job"]>;

export function jobPlace(dict: Dictionary, place: Job["place"]): string {
  return dict.jobs.place[place];
}

export function jobType(dict: Dictionary, type: Job["type"]): string {
  return dict.jobs.type[type];
}

export function jobCompany(dict: Dictionary, job: Pick<Job, "company">): string {
  return job.company ?? dict.jobs.unspecified;
}

/** `"see-body"` means a salary is mentioned in the post; null means none was found. */
export function jobPay(dict: Dictionary, job: Pick<Job, "pay">): string {
  if (job.pay === "see-body") return dict.jobs.seeBody;
  return job.pay ?? dict.jobs.unspecified;
}

/** City keys are the Chinese names stored in posts; unknown cities are shown as written. */
export function cityLabel(dict: Dictionary, city: string): string {
  return (dict.cities as Record<string, string>)[city] ?? city;
}
