/**
 * Fixture adapter: sample forum content used when no GitHub token is
 * configured (local development without secrets, CI builds, previews, the
 * demo site). fixtureAdapterFor(locale) joins the language-independent shape
 * (structure.ts) with one language's words (text.zh-TW.ts or text.en.ts), so
 * /en on the demo site shows the same forum in English.
 *
 * The content mirrors the Claude Design prototype. Names, companies, dates and
 * venues are illustrative; placeholders in [brackets] are intentional and must
 * never be replaced with invented "real" values. This holds in English too:
 * the translation keeps every placeholder bracketed ([Company name], [Date],
 * [Venue] ...). The UI shows a banner whenever this adapter is active, so
 * sample data is never mistaken for live data.
 */
import { BOARDS } from "../../boards";
import type { Locale } from "../../i18n/locales";
import { applyQuery } from "../query";
import type { ForumAdapter, Member, Reply, Thread, ThreadDetail } from "../types";
import {
  D,
  DETAIL_SHAPES,
  FIXTURE_NOW,
  LEADERBOARD,
  MEMBER_LOGINS,
  PROFILE_STATS,
  STATS,
  THREAD_SHAPES,
  ago,
  type FixtureText,
  type MemberKey,
  type ReplyShape,
} from "./structure";
import { en } from "./text.en";
import { zhTW } from "./text.zh-TW";

export { FIXTURE_NOW };

const TEXT: Record<Locale, FixtureText> = { "zh-TW": zhTW, en };

const ANON: Member = { login: "anonymous", name: "" };

function membersFor(text: FixtureText): Record<MemberKey, Member> {
  return Object.fromEntries(
    (Object.keys(MEMBER_LOGINS) as MemberKey[]).map((k) => [k, { login: MEMBER_LOGINS[k], ...text.members[k] }]),
  ) as Record<MemberKey, Member>;
}

function threadsFor(text: FixtureText, members: Record<MemberKey, Member>): Thread[] {
  return THREAD_SHAPES.map(({ author, poll, job, meetup, ...shape }) => {
    const words = text.threads[shape.number];
    return {
      ...shape,
      title: words.title,
      excerpt: words.excerpt,
      body: words.body,
      tags: words.tags,
      author: author === "anonymous" ? ANON : members[author],
      ...(poll && { poll: poll.map((votes, i) => ({ label: words.poll?.[i] ?? "", votes })) }),
      ...(job && words.job && { job: { ...job, ...words.job } }),
      ...(meetup && words.meetup && { meetup: { ...meetup, ...words.meetup } }),
    };
  });
}

function buildReply(shape: ReplyShape, text: FixtureText, members: Record<MemberKey, Member>): Reply {
  return {
    id: shape.id,
    author: members[shape.author],
    createdAt: ago(shape.minutesAgo),
    ups: shape.ups,
    body: text.replies[shape.id],
    replies: shape.replies?.map((r) => buildReply(r, text, members)),
  };
}

function detailFor(thread: Thread, threads: Thread[], text: FixtureText, members: Record<MemberKey, Member>): ThreadDetail {
  const shape = DETAIL_SHAPES[thread.number as keyof typeof DETAIL_SHAPES];
  const answer = shape?.answer && { ...buildReply(shape.answer, text, members), isAnswer: true };
  const replies = (shape?.replies ?? []).map((r) => buildReply(r, text, members));

  const people = new Map<string, Member>();
  if (!thread.anonymous) people.set(thread.author.login, thread.author);
  const walk = (list: Reply[]) =>
    list.forEach((rp) => {
      people.set(rp.author.login, rp.author);
      if (rp.replies) walk(rp.replies);
    });
  if (answer) walk([answer]);
  walk(replies);

  const related = threads
    .filter((t) => t.number !== thread.number && (t.board === thread.board || t.tags.some((g) => thread.tags.includes(g))))
    .slice(0, 3)
    .map(({ number, board, title, replyCount, solved }) => ({ number, board, title, replyCount, solved }));

  return { ...thread, ...(answer && { answer }), replies, participants: [...people.values()], related };
}

/** Deterministic pseudo-random activity so profile heatmaps are stable across renders. */
function activityFor(login: string): number[] {
  let seed = [...login].reduce((acc, ch) => acc + ch.charCodeAt(0), 7);
  return Array.from({ length: 182 }, (_, i) => {
    seed = (seed * 9301 + 49297) % 233280;
    const roll = seed / 233280;
    const weekend = i % 7 === 0 || i % 7 === 6;
    if (roll < (weekend ? 0.55 : 0.35)) return 0;
    return roll < 0.62 ? 1 : roll < 0.82 ? 3 : roll < 0.94 ? 6 : 10;
  });
}

/** Chinese sample threads, for tests of the query helpers. */
export const THREADS: Thread[] = threadsFor(zhTW, membersFor(zhTW));

const adapters = new Map<Locale, ForumAdapter>();

export function fixtureAdapterFor(locale: Locale): ForumAdapter {
  const existing = adapters.get(locale);
  if (existing) return existing;

  const text = TEXT[locale];
  const members = membersFor(text);
  const threads = threadsFor(text, members);

  const adapter: ForumAdapter = {
    source: "fixtures",

    async listThreads(query) {
      return applyQuery(threads, query, FIXTURE_NOW);
    },

    async getThread(number) {
      const thread = threads.find((t) => t.number === number);
      return thread ? detailFor(thread, threads, text, members) : null;
    },

    async getMirrorThread() {
      return null;
    },

    async boardStatus() {
      return Object.fromEntries(BOARDS.map((b) => [b.slug, true]));
    },

    async getProfile(login) {
      const member = Object.values(members).find((mm) => mm.login === login);
      if (!member) return null;
      const mine = applyQuery(threads, { author: login, sort: "new" }, FIXTURE_NOW);
      const stats = PROFILE_STATS[login] ?? {
        threads: mine.length,
        replies: mine.length * 4,
        accepted: 0,
        upsReceived: mine.reduce((n, t) => n + (t.reactions[0]?.count ?? 0), 0),
        meetups: 0,
        weeklyStreak: 0,
      };
      return { member, joinedAt: ago(400 * D), stats, activity: activityFor(login), threads: mine };
    },

    async leaderboard() {
      return LEADERBOARD.map(({ member, ...rest }) => ({ member: members[member], ...rest }));
    },

    async hotTags() {
      return text.hotTags;
    },

    async stats() {
      return STATS;
    },
  };
  adapters.set(locale, adapter);
  return adapter;
}

/**
 * Every string a reader can see in one language's sample data, for tests that
 * check the translation (no CJK in English, same placeholders in both).
 */
export function allFixtureStrings(locale: Locale): string[] {
  const text = TEXT[locale];
  const out: string[] = [...text.hotTags, ...Object.values(text.replies)];
  for (const m of Object.values(text.members)) out.push(m.name, m.bio);
  for (const t of Object.values(text.threads)) {
    out.push(t.title, t.excerpt, t.body, ...t.tags, ...(t.poll ?? []));
    if (t.job) out.push(t.job.company, t.job.pay);
    if (t.meetup) out.push(t.meetup.when, t.meetup.venue);
  }
  return out;
}
