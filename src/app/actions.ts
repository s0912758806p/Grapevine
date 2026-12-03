"use server";

/**
 * Write operations (Server Actions). Each one re-reads the session itself
 * (never trusting the client), validates input, then writes to GitHub
 * Discussions with the member's own token and refreshes the affected caches.
 *
 * With the fixture adapter nothing is persisted and the action says so.
 * Anonymous rumor posting is disabled until a bot account is configured.
 *
 * Results carry a message *code* (see `dict.actions`), not text: one action
 * serves both languages, and the client shows the code in the page's language.
 * Redirects (after posting, after signing out) keep the language from the
 * form's hidden `lang` field.
 */
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { getBoard } from "@/lib/boards";
import { githubApp, siteLinks } from "@/lib/config";
import { GitHubError } from "@/lib/github/graphql";
import { dataSource } from "@/lib/forum";
import { addComment, createDiscussion, setAnswer, setReaction, setUpvote, votePoll, type ReactionContent } from "@/lib/forum/github-write";
import { MEETUP_CITIES, normalizeTags } from "@/lib/forum/meta";
import type { MessageCode } from "@/lib/i18n/dict";
import { DEFAULT_LOCALE, isLocale, localePath, type Locale } from "@/lib/i18n/locales";
import { endSession, getWriteSession } from "@/lib/session";

type Field = "board" | "title" | "body" | "tags" | "city" | "when" | "venue";

export interface ActionState {
  ok: boolean;
  code: MessageCode | null;
  /** Values for `{name}` placeholders in the message and field errors. */
  params?: Record<string, string | number>;
  fieldErrors?: Partial<Record<Field, MessageCode>>;
  /** Set when the member must sign in (again) before retrying. */
  needsLogin?: boolean;
}

/** Sample-data mode: the demo site says so plainly; elsewhere (local, previews) it's a setup hint. */
function notConnected(): ActionState {
  return siteLinks().mainUrl
    ? { ok: false, code: "NOT_SAVED_DEMO" }
    : { ok: false, code: "NOT_SAVED_UNCONNECTED" };
}

function text(formData: FormData, key: string): string {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim() : "";
}

/** The page's language, sent by forms as a hidden field; anything else falls back to the default. */
function formLocale(formData: FormData): Locale {
  const v = formData.get("lang");
  return isLocale(v) ? v : DEFAULT_LOCALE;
}

// Server Actions are public endpoints: anyone can call them with any arguments,
// so check shapes here even though the UI only sends valid values.
const NODE_ID_RE = /^[A-Za-z0-9_=-]{1,100}$/;
const isNodeId = (v: unknown): v is string => typeof v === "string" && NODE_ID_RE.test(v);
const isThreadNumber = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v > 0;
const MEETUP_FIELD_MAX = 100;

/** Resolves the member's token, or an ActionState explaining why we can't write. */
async function writer(): Promise<{ token: string } | ActionState> {
  if (dataSource() === "fixtures") return notConnected();
  if (!githubApp()) return { ok: false, code: "SIGN_IN_NOT_CONFIGURED" };
  const session = await getWriteSession();
  if ("error" in session) {
    return {
      ok: false,
      needsLogin: true,
      code: session.error === "expired" ? "LOGIN_EXPIRED" : "LOGIN_REQUIRED",
    };
  }
  return { token: session.accessToken };
}

function fromGitHubError(err: unknown): ActionState {
  console.error("GitHub write failed:", err instanceof Error ? err.message : err);
  if (err instanceof GitHubError && err.status === 403) {
    return { ok: false, code: "GITHUB_FORBIDDEN" };
  }
  if (err instanceof GitHubError && err.status === 404) {
    return { ok: false, code: "CATEGORY_MISSING" };
  }
  return { ok: false, code: "GITHUB_UNAVAILABLE" };
}

export async function createThread(_prev: ActionState | null, formData: FormData): Promise<ActionState> {
  const board = getBoard(text(formData, "board"));
  const title = text(formData, "title");
  const body = text(formData, "body");
  const rawTags = text(formData, "tags");
  const tags = normalizeTags(rawTags);
  const city = text(formData, "city");
  const fieldErrors: ActionState["fieldErrors"] = {};
  if (!board) fieldErrors.board = "BOARD_REQUIRED";
  else if (board.maintainersOnly) fieldErrors.board = "BOARD_MAINTAINERS_ONLY";
  else if (board.kind === "anonymous") fieldErrors.board = "BOARD_ANONYMOUS_CLOSED";
  if (title.length < 6) fieldErrors.title = "TITLE_TOO_SHORT";
  if (title.length > 120) fieldErrors.title = "TITLE_TOO_LONG";
  if (body.length < 10) fieldErrors.body = "BODY_TOO_SHORT";
  if (body.length > 20000) fieldErrors.body = "BODY_TOO_LONG";
  if (rawTags && tags.length === 0) fieldErrors.tags = "TAGS_INVALID";
  if (tags.length > 5) fieldErrors.tags = "TAGS_TOO_MANY";
  if (board?.kind === "meetup" && !Object.hasOwn(MEETUP_CITIES, city)) fieldErrors.city = "CITY_REQUIRED";
  if (text(formData, "when").length > MEETUP_FIELD_MAX) fieldErrors.when = "WHEN_TOO_LONG";
  if (text(formData, "venue").length > MEETUP_FIELD_MAX) fieldErrors.venue = "VENUE_TOO_LONG";
  if (Object.keys(fieldErrors).length > 0) return { ok: false, code: "FIX_FIELDS", fieldErrors, params: { max: MEETUP_FIELD_MAX } };

  const w = await writer();
  if (!("token" in w)) return w;

  let number: number;
  try {
    const meetup = board!.kind === "meetup" ? { city, when: text(formData, "when"), venue: text(formData, "venue") } : undefined;
    ({ number } = await createDiscussion(w.token, { board: board!.slug, title, body, meta: { tags, meetup } }));
  } catch (err) {
    return fromGitHubError(err);
  }
  updateTag("threads");
  redirect(localePath(formLocale(formData), `/t/${number}`));
}

export async function createReply(_prev: ActionState | null, formData: FormData): Promise<ActionState> {
  const body = text(formData, "body");
  const discussionId = text(formData, "discussionId");
  const threadNumber = Number(text(formData, "thread"));
  if (body.length < 2) return { ok: false, code: "REPLY_EMPTY", fieldErrors: { body: "REPLY_BODY_REQUIRED" } };
  if (body.length > 20000) return { ok: false, code: "REPLY_TOO_LONG", fieldErrors: { body: "REPLY_LIMIT" } };

  const w = await writer();
  if (!("token" in w)) return w;
  const replyTo = text(formData, "replyTo");
  if (!isNodeId(discussionId) || !isThreadNumber(threadNumber) || (replyTo && !isNodeId(replyTo))) {
    return { ok: false, code: "THREAD_NOT_FOUND" };
  }
  try {
    await addComment(w.token, discussionId, body, replyTo || undefined);
  } catch (err) {
    return fromGitHubError(err);
  }
  updateTag(`thread-${threadNumber}`);
  updateTag("threads");
  return { ok: true, code: "REPLY_SENT" };
}

export type ReactionKind = "up" | "helpful" | "thanks" | "believe" | "doubt";
const CONTENT: Record<Exclude<ReactionKind, "up">, ReactionContent> = {
  helpful: "HOORAY",
  thanks: "HEART",
  believe: "THUMBS_UP",
  doubt: "THUMBS_DOWN",
};

/** Toggle an upvote or a reaction on a discussion or comment. */
export async function react(input: { subjectId: string; threadNumber: number; kind: ReactionKind; on: boolean }): Promise<ActionState> {
  if (
    !isNodeId(input?.subjectId) ||
    !isThreadNumber(input.threadNumber) ||
    typeof input.on !== "boolean" ||
    !(input.kind === "up" || Object.hasOwn(CONTENT, input.kind))
  ) {
    return { ok: false, code: "INVALID_ACTION" };
  }
  const w = await writer();
  if (!("token" in w)) return w;
  try {
    if (input.kind === "up") await setUpvote(w.token, input.subjectId, input.on);
    else await setReaction(w.token, input.subjectId, CONTENT[input.kind], input.on);
  } catch (err) {
    return fromGitHubError(err);
  }
  updateTag(`thread-${input.threadNumber}`);
  updateTag("threads");
  return { ok: true, code: null };
}

export async function vote(input: { pollOptionId: string; threadNumber: number }): Promise<ActionState> {
  if (!isNodeId(input?.pollOptionId) || !isThreadNumber(input.threadNumber)) return { ok: false, code: "INVALID_OPTION" };
  const w = await writer();
  if (!("token" in w)) return w;
  try {
    await votePoll(w.token, input.pollOptionId);
  } catch (err) {
    return fromGitHubError(err);
  }
  updateTag(`thread-${input.threadNumber}`);
  return { ok: true, code: "VOTED" };
}

/** Mark (or unmark) a reply as the accepted answer. GitHub only allows the question's author or maintainers. */
export async function markAnswer(input: { commentId: string; threadNumber: number; on: boolean }): Promise<ActionState> {
  if (!isNodeId(input?.commentId) || !isThreadNumber(input.threadNumber) || typeof input.on !== "boolean") {
    return { ok: false, code: "INVALID_REPLY" };
  }
  const w = await writer();
  if (!("token" in w)) return w;
  try {
    await setAnswer(w.token, input.commentId, input.on);
  } catch (err) {
    return fromGitHubError(err);
  }
  updateTag(`thread-${input.threadNumber}`);
  updateTag("threads");
  return { ok: true, code: input.on ? "ANSWER_MARKED" : "ANSWER_UNMARKED" };
}

export async function postRumor(_prev: ActionState | null, formData: FormData): Promise<ActionState> {
  const body = text(formData, "body");
  if (body.length < 10) return { ok: false, code: "RUMOR_TOO_SHORT", fieldErrors: { body: "RUMOR_TOO_SHORT" } };
  if (body.length > 280) return { ok: false, code: "RUMOR_TOO_LONG", fieldErrors: { body: "RUMOR_TOO_LONG" } };
  if (dataSource() === "fixtures") return notConnected();
  return { ok: false, code: "RUMOR_CLOSED" };
}

export async function signOut(formData: FormData): Promise<void> {
  await endSession();
  redirect(localePath(formLocale(formData), "/"));
}
