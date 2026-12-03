/**
 * Language-independent shape of the sample data: thread numbers, boards,
 * authors, times, reaction and vote counts, meetup coordinates and the reply
 * tree. Every word a reader sees lives in text.zh-TW.ts / text.en.ts, keyed by
 * the thread numbers, reply ids and member keys declared here, so both
 * languages always describe the same forum.
 *
 * Meetup `city` stays a Chinese key in both languages: it is the value stored
 * in posts, and the UI translates it with cityLabel().
 */
import type { Thread } from "../types";

/** Fixed clock so fixture timestamps (and therefore hot ranking) are stable. */
export const FIXTURE_NOW = Date.parse("2026-11-23T08:00:00Z");
export const ago = (minutes: number) => new Date(FIXTURE_NOW - minutes * 60_000).toISOString();
export const H = 60;
export const D = 24 * H;

export const MEMBER_LOGINS = {
  mika: "mika_dev",
  ruo: "ruo_yun",
  hsu: "hsu.chen",
  kaito: "kaito",
  yuna: "yuna.w",
  grapevine: "grapevine",
  jobs: "f2e-jobs",
} as const;
export type MemberKey = keyof typeof MEMBER_LOGINS;

export const THREAD_NUMBERS = [1, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122] as const;
export type ThreadNumber = (typeof THREAD_NUMBERS)[number];

export const REPLY_IDS = ["101-a", "101-1", "101-2", "101-2-1", "101-2-2", "101-3", "103-1", "103-2", "103-2-1"] as const;
export type ReplyId = (typeof REPLY_IDS)[number];

/** Everything about a thread except its words. */
export interface ThreadShape
  extends Omit<Thread, "number" | "title" | "excerpt" | "body" | "tags" | "author" | "poll" | "job" | "meetup"> {
  number: ThreadNumber;
  author: MemberKey | "anonymous";
  /** Vote counts; labels come from the text table, in the same order. */
  poll?: number[];
  job?: Pick<NonNullable<Thread["job"]>, "place" | "type">;
  meetup?: Pick<NonNullable<Thread["meetup"]>, "city" | "going" | "lat" | "lng">;
}

export interface ReplyShape {
  id: ReplyId;
  author: MemberKey;
  minutesAgo: number;
  ups: number;
  replies?: ReplyShape[];
}

const r = (up: number, helpful = 0, thanks = 0) => [
  { kind: "up" as const, count: up },
  { kind: "helpful" as const, count: helpful },
  { kind: "thanks" as const, count: thanks },
];

const at = (created: number, lastActivity: number) => ({ createdAt: ago(created), lastActivityAt: ago(lastActivity) });

export const THREAD_SHAPES: ThreadShape[] = [
  { number: 1, board: "announcements", author: "grapevine", ...at(30 * D, 2 * D), replyCount: 12, reactions: r(58), pinned: true },
  { number: 101, board: "qa", author: "mika", ...at(2 * H, 8), replyCount: 18, reactions: r(42, 15, 6), solved: true, featured: true },
  { number: 102, board: "qa", author: "kaito", ...at(12, 12), replyCount: 0, reactions: r(3) },
  { number: 103, board: "columns", author: "ruo", ...at(5 * H, 40), replyCount: 24, reactions: r(87, 20, 11), featured: true },
  { number: 104, board: "general", author: "hsu", ...at(26 * H, 3 * H), replyCount: 56, reactions: r(31), poll: [48, 35, 22] },
  { number: 105, board: "jobs", author: "jobs", ...at(28 * H, 6 * H), replyCount: 4, reactions: r(12), job: { place: "tpe", type: "full" } },
  { number: 106, board: "jobs", author: "jobs", ...at(2 * D, 2 * D), replyCount: 1, reactions: r(5), job: { place: "hsc", type: "full" } },
  { number: 107, board: "jobs", author: "jobs", ...at(3 * D, 1 * D), replyCount: 7, reactions: r(21), job: { place: "remote", type: "full" } },
  { number: 108, board: "jobs", author: "jobs", ...at(4 * D, 4 * D), replyCount: 0, reactions: r(4), job: { place: "remote", type: "contract" } },
  { number: 109, board: "jobs", author: "jobs", ...at(7 * D, 5 * D), replyCount: 2, reactions: r(9), job: { place: "txg", type: "part" } },
  { number: 110, board: "weekly", author: "grapevine", ...at(2 * D, 5 * H), replyCount: 9, reactions: r(19) },
  { number: 111, board: "rumors", author: "anonymous", anonymous: true, ...at(3 * D, 1 * D), replyCount: 27, reactions: r(64), credibility: { believe: 46, doubt: 18 } },
  { number: 112, board: "rumors", author: "anonymous", anonymous: true, ...at(4 * D, 2 * D), replyCount: 11, reactions: r(23), credibility: { believe: 23, doubt: 33 } },
  { number: 113, board: "rumors", author: "anonymous", anonymous: true, ...at(5 * D, 3 * D), replyCount: 15, reactions: r(38), credibility: { believe: 38, doubt: 20 } },
  { number: 114, board: "rumors", author: "anonymous", anonymous: true, ...at(7 * D, 6 * D), replyCount: 4, reactions: r(12), credibility: { believe: 12, doubt: 15 } },
  { number: 115, board: "meetups", author: "ruo", ...at(6 * D, 1 * D), replyCount: 18, reactions: r(26), meetup: { city: "台北", going: 18, lat: 25.0418, lng: 121.5654 } },
  { number: 116, board: "meetups", author: "kaito", ...at(8 * D, 2 * D), replyCount: 9, reactions: r(14), meetup: { city: "新竹", going: 9, lat: 24.8066, lng: 120.9686 } },
  { number: 117, board: "meetups", author: "yuna", ...at(9 * D, 3 * D), replyCount: 14, reactions: r(30), meetup: { city: "台中", going: 14, lat: 24.1477, lng: 120.6736 } },
  { number: 118, board: "qa", author: "yuna", ...at(3 * D, 2 * D), replyCount: 12, reactions: r(17, 9), solved: true },
  { number: 119, board: "columns", author: "hsu", ...at(3 * D, 1 * D), replyCount: 7, reactions: r(33, 12), featured: true },
  { number: 120, board: "qa", author: "yuna", ...at(6 * H, 6 * H), replyCount: 0, reactions: r(2) },
  { number: 121, board: "qa", author: "ruo", ...at(14 * D, 12 * D), replyCount: 9, reactions: r(15, 4), solved: true },
  { number: 122, board: "general", author: "ruo", ...at(7 * D, 5 * D), replyCount: 31, reactions: r(20), poll: [14, 21, 9] },
];

const rp = (id: ReplyId, author: MemberKey, minutesAgo: number, ups: number, replies?: ReplyShape[]): ReplyShape => ({
  id,
  author,
  minutesAgo,
  ups,
  replies,
});

export const DETAIL_SHAPES: Partial<Record<ThreadNumber, { answer?: ReplyShape; replies: ReplyShape[] }>> = {
  101: {
    answer: rp("101-a", "ruo", 60, 36),
    replies: [
      rp("101-1", "hsu", 60, 8),
      rp("101-2", "kaito", 40, 5, [rp("101-2-1", "mika", 30, 3), rp("101-2-2", "ruo", 22, 4)]),
      rp("101-3", "yuna", 8, 2),
    ],
  },
  103: {
    replies: [rp("103-1", "mika", 120, 6), rp("103-2", "kaito", 40, 3, [rp("103-2-1", "ruo", 30, 5)])],
  },
};

export const PROFILE_STATS: Record<string, { threads: number; replies: number; accepted: number; upsReceived: number; meetups: number; weeklyStreak: number }> = {
  ruo_yun: { threads: 23, replies: 186, accepted: 17, upsReceived: 942, meetups: 3, weeklyStreak: 4 },
  mika_dev: { threads: 12, replies: 121, accepted: 9, upsReceived: 512, meetups: 1, weeklyStreak: 2 },
};

export const LEADERBOARD: { member: MemberKey; replies: number; xp: number }[] = [
  { member: "ruo", replies: 38, xp: 1460 },
  { member: "mika", replies: 29, xp: 820 },
  { member: "hsu", replies: 21, xp: 610 },
  { member: "kaito", replies: 14, xp: 240 },
  { member: "yuna", replies: 9, xp: 90 },
];

export const STATS = {
  threadsThisWeek: 64,
  repliesThisWeek: 695,
  medianFirstReplyHours: 3.2,
  qaSolvedRate: 0.71,
  daily: [11, 12, 8, 6, 14, 15, 13, 12, 13, 7, 6, 16, 18, 15],
  repliesByBoard: [
    { board: "qa", count: 214 },
    { board: "general", count: 176 },
    { board: "rumors", count: 131 },
    { board: "columns", count: 88 },
    { board: "jobs", count: 47 },
    { board: "weekly", count: 39 },
  ],
};

/** The words of one thread. Poll labels follow the order of ThreadShape.poll. */
export interface ThreadText {
  title: string;
  excerpt: string;
  body: string;
  tags: string[];
  poll?: string[];
  job?: { company: string; pay: string };
  meetup?: { when: string; venue: string };
}

/**
 * One language's words for the whole sample forum. The Record types make a
 * missing or extra thread number, reply id or member a type error, so the two
 * languages cannot drift apart.
 */
export interface FixtureText {
  members: Record<MemberKey, { name: string; bio: string }>;
  threads: Record<ThreadNumber, ThreadText>;
  replies: Record<ReplyId, string>;
  hotTags: string[];
}
