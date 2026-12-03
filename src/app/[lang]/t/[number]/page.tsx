import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { Avatar, BoardChip, Markdown, MemberLink, SolvedChip } from "@/components/forum/bits";
import { BookmarkButton } from "@/components/forum/BookmarkButton";
import { FeedSkeleton } from "@/components/forum/Feed";
import { CommentActions, CredibilityVote, PollVote, ReactionBar, ReplyBox } from "@/components/forum/Interactive";
import { getViewer } from "@/lib/session";
import { RelativeTime } from "@/components/forum/RelativeTime";
import styles from "@/components/forum/forum.module.css";
import { Columns } from "@/components/layout/Columns";
import { getBoard } from "@/lib/boards";
import { dataSource, getThread, listThreads } from "@/lib/forum";
import { upCount } from "@/lib/forum/query";
import { boardText, cityLabel, jobCompany, jobPay, jobPlace } from "@/lib/i18n/labels";
import type { Dictionary } from "@/lib/i18n/dict";
import { fmt, plural } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locales";
import { rich } from "@/lib/i18n/rich";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getI18n, getLocale } from "@/lib/i18n/server";
import type { Reply, ThreadDetail } from "@/lib/forum/types";

// Prerender the newest threads; others render on first visit. Cache Components
// requires at least one entry, so an empty forum (or a GitHub outage at build
// time) falls back to a placeholder that simply renders "not found".
export async function generateStaticParams() {
  try {
    const threads = (await listThreads({ sort: "new", limit: 50 })).filter((t) => !t.external);
    if (threads.length > 0) return threads.map((t) => ({ number: String(t.number) }));
  } catch (err) {
    console.warn("Could not list threads for prerendering:", err instanceof Error ? err.message : err);
  }
  return [{ number: "1" }];
}

async function load(params: PageProps<"/[lang]/t/[number]">["params"]) {
  const { number } = await params;
  const n = Number(number);
  if (!Number.isInteger(n) || n <= 0) return null;
  return getThread(n, await getLocale());
}

export async function generateMetadata(props: PageProps<"/[lang]/t/[number]">): Promise<Metadata> {
  const thread = await load(props.params);
  if (!thread) return {};
  const { locale, t } = await getI18n();
  return pageMetadata({ locale, dict: t, path: `/t/${thread.number}`, title: thread.title, description: thread.excerpt, type: "article", publishedTime: thread.createdAt });
}

interface ReplyContext {
  threadNumber: number;
  discussionId?: string;
  /** Viewer is the question's author on a Q&A thread. */
  canMarkAnswer: boolean;
  locale: Locale;
  t: Dictionary;
}

function ReplyItem({ reply, ctx }: { reply: Reply; ctx: ReplyContext }) {
  const live = !!ctx.discussionId;
  return (
    <article className={`card ${styles.reply}`}>
      <div className="row" style={{ marginBottom: 8 }}>
        <Avatar member={reply.author} size={32} />
        <MemberLink member={reply.author} />
        <span className="muted" style={{ fontSize: 13 }}>
          <RelativeTime iso={reply.createdAt} />
        </span>
      </div>
      <Markdown source={reply.body} />
      <CommentActions
        commentId={reply.id}
        parentId={reply.id}
        threadNumber={ctx.threadNumber}
        discussionId={ctx.discussionId}
        ups={reply.ups}
        live={live}
        canMarkAnswer={ctx.canMarkAnswer}
        isAnswer={reply.isAnswer}
      />
      {reply.replies && reply.replies.length > 0 && (
        <details open>
          <summary className={styles.childToggle}>{plural(ctx.locale, reply.replies.length, ctx.t.common.replies)}</summary>
          <div className={styles.children}>
            {reply.replies.map((child) => (
              <div key={child.id}>
                <div className="row" style={{ gap: 8, marginBottom: 4 }}>
                  <Avatar member={child.author} size={26} />
                  <MemberLink member={child.author} />
                  <span className="muted" style={{ fontSize: 12 }}>
                    <RelativeTime iso={child.createdAt} />
                  </span>
                </div>
                <Markdown source={child.body} />
                <CommentActions
                  commentId={child.id}
                  parentId={reply.id}
                  threadNumber={ctx.threadNumber}
                  discussionId={ctx.discussionId}
                  ups={child.ups}
                  live={live}
                />
              </div>
            ))}
          </div>
        </details>
      )}
    </article>
  );
}

function JsonLd({ thread, url, anonymous }: { thread: ThreadDetail; url: string; anonymous: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "DiscussionForumPosting",
    headline: thread.title,
    text: thread.excerpt,
    datePublished: thread.createdAt,
    url,
    author: { "@type": "Person", name: thread.anonymous ? anonymous : thread.author.name },
    interactionStatistic: [
      { "@type": "InteractionCounter", interactionType: "https://schema.org/CommentAction", userInteractionCount: thread.replyCount },
      { "@type": "InteractionCounter", interactionType: "https://schema.org/LikeAction", userInteractionCount: upCount(thread.reactions) },
    ],
  };
  // JSON.stringify output with "<" escaped cannot break out of the script element.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

async function ThreadView({ params }: { params: PageProps<"/[lang]/t/[number]">["params"] }) {
  const thread = await load(params);
  if (!thread) notFound();
  const board = getBoard(thread.board);
  const { locale, t: dict, href } = await getI18n();
  const shownReplies = thread.replies.length + (thread.answer ? 1 : 0);
  const viewer = await getViewer();
  const ctx: ReplyContext = {
    threadNumber: thread.number,
    discussionId: thread.id,
    canMarkAnswer: !!viewer && board?.kind === "qa" && !thread.anonymous && viewer.login === thread.author.login,
    locale,
    t: dict,
  };
  const pollTotal = thread.poll?.reduce((n, o) => n + o.votes, 0) ?? 0;

  return (
    <Columns
      nav={false}
      aside={
        <>
          <section className={`card ${styles.widget} stack`} style={{ gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 15 }}>{dict.thread.info}</h2>
            <div className={styles.infoRow}>
              <span className="muted">{dict.thread.posted}</span>
              <RelativeTime iso={thread.createdAt} />
            </div>
            <div className={styles.infoRow}>
              <span className="muted">{dict.thread.lastActive}</span>
              <RelativeTime iso={thread.lastActivityAt} />
            </div>
            <div className={styles.infoRow}>
              <span className="muted">{dict.thread.participants}</span>
              <span>{plural(locale, thread.participants.length, dict.thread.people)}</span>
            </div>
            {thread.participants.length > 0 && (
              <div className={styles.facepile}>
                {thread.participants.slice(0, 6).map((p) => (
                  <Avatar key={p.login} member={p} size={32} />
                ))}
              </div>
            )}
            <BookmarkButton number={thread.number} title={thread.title} board={thread.board} withLabel />
            {thread.url && (
              <a href={thread.url} className="btn btn-quiet" style={{ justifyContent: "flex-start" }}>
                <Icon name="github" size={16} />
                {dict.thread.openOnGitHub}
              </a>
            )}
          </section>
          {thread.related.length > 0 && (
            <section className={`card ${styles.widget}`}>
              <h2 className={styles.widgetTitle}>{dict.thread.related}</h2>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12, fontSize: 14 }}>
                {thread.related.map((r) => (
                  <li key={r.number}>
                    <Link href={href(`/t/${r.number}`)} style={{ color: "var(--text)", fontWeight: 600 }}>
                      {r.title}
                    </Link>
                    <div className="muted" style={{ fontSize: 12 }}>
                      {getBoard(r.board) && boardText(dict, r.board).name} · {r.replyCount > 0 ? plural(locale, r.replyCount, dict.common.replies) : dict.common.noReplies}
                      {r.solved ? ` · ${dict.common.solved}` : ""}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      }
    >
      <JsonLd thread={thread} url={href(`/t/${thread.number}`)} anonymous={dict.thread.anonymous} />
      <nav aria-label={dict.common.breadcrumb} className="muted row" style={{ fontSize: 14, gap: 8 }}>
        <Link href={href("/")}>{dict.common.feed}</Link>
        <span aria-hidden="true">/</span>
        <Link href={href(`/c/${thread.board}`)}>{board && boardText(dict, board.slug).name}</Link>
      </nav>
      <div className="stack" style={{ gap: 10 }}>
        <div className="row" style={{ gap: 8 }}>
          <BoardChip slug={thread.board} link />
          {thread.solved && <SolvedChip />}
          {thread.tags.map((g) => (
            <Link key={g} href={href(`/search?tag=${encodeURIComponent(g)}`)} className="tag">
              #{g}
            </Link>
          ))}
        </div>
        <h1 className="page-title">{thread.title}</h1>
      </div>

      <article className={`card ${styles.post}`}>
        <div className={styles.postHead}>
          <Avatar member={thread.author} size={32} anonymous={thread.anonymous} />
          <MemberLink member={thread.author} anonymous={thread.anonymous} />
          <span className="muted" style={{ fontSize: 13 }}>
            <RelativeTime iso={thread.createdAt} prefix={dict.common.postedAt} />
          </span>
          {thread.url && (
            <a href={thread.url} style={{ marginLeft: "auto", fontSize: 13 }}>
              {dict.thread.viewOriginal}
            </a>
          )}
        </div>
        <Markdown source={thread.body} />
        {thread.job && (
          <dl className="row text-2" style={{ gap: 18, fontSize: 14, margin: "12px 0 0" }}>
            <div><dt className="muted" style={{ display: "inline" }}>{dict.thread.company} </dt><dd style={{ display: "inline", margin: 0 }}>{jobCompany(dict, thread.job)}</dd></div>
            <div><dt className="muted" style={{ display: "inline" }}>{dict.thread.place} </dt><dd style={{ display: "inline", margin: 0 }}>{jobPlace(dict, thread.job.place)}</dd></div>
            <div><dt className="muted" style={{ display: "inline" }}>{dict.thread.pay} </dt><dd style={{ display: "inline", margin: 0 }}>{jobPay(dict, thread.job)}</dd></div>
          </dl>
        )}
        {thread.meetup && (
          <dl className="row text-2" style={{ gap: 18, fontSize: 14, margin: "12px 0 0" }}>
            <div><dt className="muted" style={{ display: "inline" }}>{dict.thread.city} </dt><dd style={{ display: "inline", margin: 0 }}>{cityLabel(dict, thread.meetup.city)}</dd></div>
            <div><dt className="muted" style={{ display: "inline" }}>{dict.thread.time} </dt><dd style={{ display: "inline", margin: 0 }}>{thread.meetup.when || dict.common.seeBody}</dd></div>
            <div><dt className="muted" style={{ display: "inline" }}>{dict.thread.venue} </dt><dd style={{ display: "inline", margin: 0 }}>{thread.meetup.venue || dict.common.seeBody}</dd></div>
          </dl>
        )}
        {thread.poll && (
          <section aria-label={dict.thread.pollResults} className="stack" style={{ gap: 10, marginTop: 16 }}>
            {thread.pollQuestion && <strong>{thread.pollQuestion}</strong>}
            {thread.poll.map((o) => {
              const pct = pollTotal ? Math.round((o.votes / pollTotal) * 100) : 0;
              return (
                <div key={o.label} className={styles.pollOption}>
                  <span>{o.label}</span>
                  <span className="text-2">{plural(locale, o.votes, dict.thread.votes, { pct })}</span>
                  <span className={styles.pollBar} aria-hidden="true">
                    <span className={styles.pollFill} style={{ width: `${pct}%` }} />
                  </span>
                </div>
              );
            })}
            <PollVote options={thread.poll} threadNumber={thread.number} />
          </section>
        )}
        {thread.credibility && (
          <div className="stack" style={{ gap: 10, marginTop: 16, maxWidth: 420 }}>
            <CredibilityVote believe={thread.credibility.believe} doubt={thread.credibility.doubt} subjectId={thread.id} threadNumber={thread.number} />
          </div>
        )}
        <div className="row" style={{ gap: 8, marginTop: 16 }}>
          <ReactionBar reactions={thread.reactions} subjectId={thread.id} threadNumber={thread.number} />
          <span style={{ flex: 1 }} />
          <BookmarkButton number={thread.number} title={thread.title} board={thread.board} withLabel />
        </div>
      </article>

      {thread.answer && (
        <section aria-label={dict.thread.acceptedAnswer} className={`card ${styles.answer}`}>
          <div className={styles.answerLabel}>
            <Icon name="checkCircle" />
            {dict.thread.acceptedBy}
          </div>
          <div className="row" style={{ marginBottom: 12 }}>
            <Avatar member={thread.answer.author} size={32} />
            <MemberLink member={thread.answer.author} />
            <span className="muted" style={{ fontSize: 13 }}>
              <RelativeTime iso={thread.answer.createdAt} />
            </span>
          </div>
          <Markdown source={thread.answer.body} />
          <CommentActions
            commentId={thread.answer.id}
            parentId={thread.answer.id}
            threadNumber={thread.number}
            discussionId={thread.id}
            ups={thread.answer.ups}
            live={!!thread.id}
            canMarkAnswer={ctx.canMarkAnswer}
            isAnswer
          />
        </section>
      )}

      <h2 style={{ margin: "8px 0 0", fontSize: 18 }}>{plural(locale, thread.replyCount, dict.common.replies)}</h2>
      {shownReplies < thread.replyCount && (
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>
          {dataSource() === "fixtures"
            ? fmt(dict.thread.sampleReplies, { n: shownReplies })
            : rich(fmt(dict.thread.firstReplies, { n: shownReplies }), {
                rest: thread.url ? <a href={thread.url}>{dict.thread.allOnGitHub}</a> : dict.thread.restOnGitHub,
              })}
        </p>
      )}
      {thread.replies.map((r) => (
        <ReplyItem key={r.id} reply={r} ctx={ctx} />
      ))}

      <ReplyBox threadNumber={thread.number} discussionId={thread.id} />
    </Columns>
  );
}

export default function ThreadPage(props: PageProps<"/[lang]/t/[number]">) {
  return (
    <Suspense fallback={<div className="container-narrow page"><FeedSkeleton /></div>}>
      <ThreadView params={props.params} />
    </Suspense>
  );
}
