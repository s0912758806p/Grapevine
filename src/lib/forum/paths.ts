/**
 * The page a thread lives on. Discussions are at /t/<number>; mirrored issues
 * (Weekly Reading, Jobs) carry their own href (/c/<board>/<number>), and
 * /t/<number> would be a 404 for them. Every link to a thread that may come
 * from a mirrored board goes through here. Returns the unprefixed path; pages
 * add the language prefix with href().
 */
import type { Thread } from "./types";

export function threadPath(thread: Pick<Thread, "number" | "href">): string {
  return thread.href ?? `/t/${thread.number}`;
}
