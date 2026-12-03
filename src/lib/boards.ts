/**
 * Board (看板) registry — the single source of truth for every board in the forum.
 *
 * Each board maps 1:1 to a GitHub Discussions category in the forum repo
 * (`discussionCategory`). The `weekly` and `jobs` boards additionally mirror
 * read-only content from external issue trackers (`mirror`).
 *
 * `tone` selects the colour token pair used by chips, dots and headers
 * (see the `.tone-*` classes in src/app/globals.css).
 *
 * Names, hints, descriptions and rules are UI text, so they live in the
 * dictionaries (`dict.boards[slug]`, see src/lib/i18n/labels.ts).
 */

export type BoardTone = "grape" | "neutral" | "sky" | "vine" | "amber" | "teal" | "rose";

export type BoardKind = "discussion" | "qa" | "anonymous" | "mirror" | "meetup" | "announcement";

export interface Board {
  slug: string;
  tone: BoardTone;
  kind: BoardKind;
  /** GitHub Discussions category name in the forum repo. */
  discussionCategory: string;
  /** External repo whose issues are mirrored read-only into this board. */
  mirror?: { owner: string; repo: string };
  /** Only maintainers can start threads here. */
  maintainersOnly?: boolean;
}

export const BOARDS: Board[] = [
  {
    slug: "announcements",
    tone: "grape",
    kind: "announcement",
    discussionCategory: "Announcements",
    maintainersOnly: true,
  },
  {
    slug: "general",
    tone: "neutral",
    kind: "discussion",
    discussionCategory: "General",
  },
  {
    slug: "qa",
    tone: "sky",
    kind: "qa",
    discussionCategory: "Q&A",
  },
  {
    slug: "columns",
    tone: "vine",
    kind: "discussion",
    discussionCategory: "Columns",
  },
  {
    slug: "weekly",
    tone: "amber",
    kind: "mirror",
    discussionCategory: "Weekly",
    mirror: { owner: "ruanyf", repo: "weekly" },
  },
  {
    slug: "jobs",
    tone: "teal",
    kind: "mirror",
    discussionCategory: "Jobs",
    mirror: { owner: "f2etw", repo: "jobs" },
  },
  {
    slug: "rumors",
    tone: "rose",
    kind: "anonymous",
    discussionCategory: "Rumors",
  },
  {
    slug: "meetups",
    tone: "sky",
    kind: "meetup",
    discussionCategory: "Meetups",
  },
];

const bySlug = new Map(BOARDS.map((b) => [b.slug, b]));

export function getBoard(slug: string): Board | undefined {
  return bySlug.get(slug);
}

export function requireBoard(slug: string): Board {
  const board = bySlug.get(slug);
  if (!board) throw new Error(`Unknown board: ${slug}`);
  return board;
}
