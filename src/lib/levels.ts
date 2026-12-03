/**
 * Member levels and badges, computed from real forum activity (no client-side
 * XP bookkeeping). Thresholds carry over from the v1 character system. Level
 * titles and badge names are UI text, so they live in the dictionaries
 * (`dict.levels`, `dict.badges`).
 */
import type { MemberProfile } from "./forum/types";
import type { Dictionary } from "./i18n/dict";

export const LEVELS = [
  { level: 1, minXp: 0 },
  { level: 2, minXp: 50 },
  { level: 3, minXp: 150 },
  { level: 4, minXp: 350 },
  { level: 5, minXp: 700 },
  { level: 6, minXp: 1200 },
  { level: 7, minXp: 2000 },
] as const;

export const XP_RULES = { thread: 25, reply: 5, accepted: 30, upReceived: 1 } as const;

export function xpFromStats(stats: MemberProfile["stats"]): number {
  return (
    stats.threads * XP_RULES.thread +
    stats.replies * XP_RULES.reply +
    stats.accepted * XP_RULES.accepted +
    stats.upsReceived * XP_RULES.upReceived
  );
}

export interface LevelInfo {
  level: number;
  xp: number;
  /** Next level, or null at the top level. */
  next: { level: number; remaining: number } | null;
  /** 0–100 progress towards the next level. */
  progress: number;
}

export function levelFor(xp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  let index = 0;
  LEVELS.forEach((l, i) => {
    if (safeXp >= l.minXp) index = i;
  });
  const current = LEVELS[index];
  const next = LEVELS[index + 1];
  if (!next) return { level: current.level, xp: safeXp, next: null, progress: 100 };
  const span = next.minXp - current.minXp;
  return {
    level: current.level,
    xp: safeXp,
    next: { level: next.level, remaining: next.minXp - safeXp },
    progress: Math.round(((safeXp - current.minXp) / span) * 100),
  };
}

export type LevelNumber = keyof Dictionary["levels"];

export function levelTitle(dict: Dictionary, level: number): string {
  return dict.levels[String(level) as LevelNumber];
}

export function levelLabel(dict: Dictionary, xp: number): string {
  const { level } = levelFor(xp);
  return `Lv.${level} ${levelTitle(dict, level)}`;
}

export type BadgeId = keyof Dictionary["badges"];

export interface Badge {
  id: BadgeId;
  earned: boolean;
}

export function badgesFor(stats: MemberProfile["stats"], topThreadUps: number): Badge[] {
  return [
    { id: "first-thread", earned: stats.threads >= 1 },
    { id: "solver", earned: stats.accepted >= 10 },
    { id: "weekly-regular", earned: stats.weeklyStreak >= 4 },
    { id: "meetup-buddy", earned: stats.meetups >= 3 },
    { id: "voice", earned: topThreadUps >= 100 },
    { id: "curator", earned: stats.threads >= 50 },
  ];
}
