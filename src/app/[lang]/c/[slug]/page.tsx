import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { FeedSkeleton, PinnedThreads, SortTabs, ThreadList } from "@/components/forum/Feed";
import { CredibilityVote, RumorBox } from "@/components/forum/Interactive";
import { RelativeTime } from "@/components/forum/RelativeTime";
import { BoardRules, HotTags, Leaderboard } from "@/components/forum/Sidebar";
import { EmptyState } from "@/components/forum/ThreadCard";
import styles from "@/components/forum/forum.module.css";
import { Columns } from "@/components/layout/Columns";
import { BOARDS, getBoard, type Board } from "@/lib/boards";
import { dataSource, getBoardStatus, listThreads } from "@/lib/forum";
import { threadPath } from "@/lib/forum/paths";
import { parseSort } from "@/lib/forum/query";
import type { Thread } from "@/lib/forum/types";
import { boardText, cityLabel, jobCompany, jobPay, jobPlace, jobType } from "@/lib/i18n/labels";
import { fmt, plural } from "@/lib/i18n/format";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getI18n, getLocale } from "@/lib/i18n/server";
import type { Dictionary } from "@/lib/i18n/dict";
import type { Locale } from "@/lib/i18n/locales";

export function generateStaticParams() {
  return BOARDS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata(props: PageProps<"/[lang]/c/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const board = getBoard(slug);
  if (!board) return {};
  const { locale, t } = await getI18n();
  const text = boardText(t, board.slug);
  return pageMetadata({ locale, dict: t, path: `/c/${board.slug}`, title: text.name, description: text.description });
}

const BOARD_ICON: Record<Board["kind"], IconName> = {
  announcement: "pin",
  discussion: "chat",
  qa: "question",
  mirror: "list",
  anonymous: "eyeOff",
  meetup: "mapPin",
};

type SearchParams = PageProps<"/[lang]/c/[slug]">["searchParams"];

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

const PLACES = ["", "tpe", "hsc", "txg", "remote"] as const;
const TYPES = ["", "full", "part", "contract"] as const;

async function JobList({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const place = first(sp.place) ?? "";
  const type = first(sp.type) ?? "";
  const qs = (p: string, t: string) => {
    const q = new URLSearchParams();
    if (p) q.set("place", p);
    if (t) q.set("type", t);
    const s = q.toString();
    return href(s ? `/c/jobs?${s}` : "/c/jobs");
  };
  const { locale, t: dict, href } = await getI18n();
  const jobs = (await listThreads({ board: "jobs", sort: "new" }, await getLocale())).filter(
    (t) => (!place || t.job?.place === place) && (!type || t.job?.type === type),
  );
  return (
    <>
      <div className="card card-flat card-pad stack" style={{ gap: 12 }}>
        <div className={styles.filterRow} role="group" aria-label={dict.board.place}>
          <span className={styles.filterLabel}>{dict.board.place}</span>
          {PLACES.map((id) => (
            <Link key={id || "all"} href={qs(id, type)} className="pill" aria-current={place === id ? "true" : undefined} scroll={false}>
              {id ? jobPlace(dict, id) : dict.common.all}
            </Link>
          ))}
        </div>
        <div className={styles.filterRow} role="group" aria-label={dict.board.type}>
          <span className={styles.filterLabel}>{dict.board.type}</span>
          {TYPES.map((id) => (
            <Link key={id || "all"} href={qs(place, id)} className="pill" aria-current={type === id ? "true" : undefined} scroll={false}>
              {id ? jobType(dict, id) : dict.common.all}
            </Link>
          ))}
        </div>
      </div>
      <p className="text-2" style={{ margin: "4px 2px 0", fontSize: 14 }} aria-live="polite">
        {plural(locale, jobs.length, dict.board.jobCount)}
      </p>
      {jobs.length === 0 ? (
        <EmptyState title={dict.board.noJobsTitle} body={dict.board.noJobsBody} />
      ) : (
        jobs.map((th) => <JobCard key={th.number} thread={th} dict={dict} locale={locale} href={href} />)
      )}
    </>
  );
}

function JobCard({ thread, dict, locale, href }: { thread: Thread; dict: Dictionary; locale: Locale; href: (path: string) => string }) {
  const job = thread.job!;
  return (
    <article className={`card ${styles.job}`}>
      <span className={styles.jobMono} aria-hidden="true">
        {String.fromCharCode(65 + (thread.number % 26))}
      </span>
      <div style={{ flex: "1 1 360px", minWidth: 0 }} className="stack">
        <h2 style={{ margin: 0, fontSize: 17 }}>
          <Link href={href(threadPath(thread))} style={{ color: "var(--text)" }}>
            {thread.title}
          </Link>
        </h2>
        <div className="row text-2" style={{ gap: 14, fontSize: 13 }}>
          <span>{jobCompany(dict, job)}</span>
          <span className="row" style={{ gap: 5 }}>
            <Icon name="mapPin" size={15} />
            {jobPlace(dict, job.place)}
          </span>
          <span>{jobType(dict, job.type)}</span>
          <span>{fmt(dict.board.pay, { pay: jobPay(dict, job) })}</span>
        </div>
        <div className="row" style={{ gap: 6 }}>
          {thread.tags.map((g) => (
            <span key={g} className="tag">
              #{g}
            </span>
          ))}
        </div>
      </div>
      <div className="stack muted" style={{ alignItems: "flex-end", gap: 6, fontSize: 13 }}>
        <RelativeTime iso={thread.createdAt} />
        <span className="row" style={{ gap: 5 }}>
          <Icon name="chat" size={15} />
          {plural(locale, thread.replyCount, dict.board.questions)}
        </span>
      </div>
    </article>
  );
}

async function RumorWall() {
  const [rumors, { t: dict, href }] = await Promise.all([listThreads({ board: "rumors", sort: "new" }, await getLocale()), getI18n()]);
  return (
    <>
      <RumorBox planned={dataSource() !== "fixtures"} />
      {rumors.length === 0 && <EmptyState title={dict.board.noRumorsTitle} body={dict.board.noRumorsBody} />}
      <div className="grid-2">
        {rumors.map((th) => (
          <article key={th.number} className={`card ${styles.rumor}`}>
            <div className="row muted" style={{ gap: 8, fontSize: 13 }}>
              <span className="avatar tone-rose" style={{ width: 26, height: 26, fontSize: 12 }} aria-hidden="true">
                ?
              </span>
              {dict.common.anonymous} · <RelativeTime iso={th.createdAt} />
            </div>
            <p style={{ margin: 0, fontSize: 15 }}>
              <Link href={href(`/t/${th.number}`)} style={{ color: "var(--text)" }}>
                {th.title}
              </Link>
            </p>
            {th.credibility && (
              <CredibilityVote believe={th.credibility.believe} doubt={th.credibility.doubt} subjectId={th.id} threadNumber={th.number} />
            )}
          </article>
        ))}
      </div>
    </>
  );
}

async function MeetupList() {
  const [meetups, { locale, t: dict, href }] = await Promise.all([listThreads({ board: "meetups", sort: "new" }, await getLocale()), getI18n()]);
  return (
    <>
      <Link href={href("/meetups")} className="btn" style={{ alignSelf: "flex-start" }}>
        <Icon name="mapPin" />
        {dict.board.viewOnMap}
      </Link>
      {meetups.length === 0 && <EmptyState title={dict.board.noMeetupsTitle} body={dict.board.noMeetupsBody} />}
      {meetups.map((th) => (
        <article key={th.number} className="card card-pad stack" style={{ gap: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--grape)" }}>{th.meetup && cityLabel(dict, th.meetup.city)}</span>
          <h2 style={{ margin: 0, fontSize: 17 }}>
            <Link href={href(`/t/${th.number}`)} style={{ color: "var(--text)" }}>
              {th.title}
            </Link>
          </h2>
          <span className="text-2" style={{ fontSize: 13 }}>
            {th.meetup?.when} · {th.meetup?.venue}
          </span>
          <span className="muted" style={{ fontSize: 13 }}>
            {plural(locale, th.meetup?.going ?? 0, dict.common.going)}
          </span>
        </article>
      ))}
    </>
  );
}

async function SortedList({ board, searchParams }: { board: Board; searchParams: SearchParams }) {
  const sort = parseSort((await searchParams).sort);
  return (
    <>
      <div className="row" style={{ justifyContent: "flex-end" }}>
        <SortTabs basePath={`/c/${board.slug}`} current={sort} />
      </div>
      <PinnedThreads board={board.slug} />
      <ThreadList board={board.slug} sort={sort} showBoard={false} />
    </>
  );
}

function BoardBody({ board, searchParams }: { board: Board; searchParams: SearchParams }) {
  if (board.slug === "jobs") return <JobList searchParams={searchParams} />;
  if (board.kind === "anonymous") return <RumorWall />;
  if (board.kind === "meetup") return <MeetupList />;
  return <SortedList board={board} searchParams={searchParams} />;
}

async function BoardView({ params, searchParams }: { params: PageProps<"/[lang]/c/[slug]">["params"]; searchParams: SearchParams }) {
  const { slug } = await params;
  const board = getBoard(slug);
  if (!board) notFound();
  const [status, { t: dict, href }] = await Promise.all([getBoardStatus(), getI18n()]);
  const text = boardText(dict, board.slug);
  const hasCategory = status[board.slug] !== false;
  const cta =
    board.maintainersOnly || board.kind === "anonymous" || !hasCategory
      ? null
      : board.slug === "jobs" && board.mirror
        ? { href: `https://github.com/${board.mirror.owner}/${board.mirror.repo}/issues/new`, label: dict.board.postJob }
        : { href: href(`/new?board=${board.slug}`), label: board.kind === "mirror" ? dict.board.startDiscussion : dict.board.postHere };
  return (
    <>
      <section className={`${styles.boardHero} tone-${board.tone}`}>
        <div className={`container-narrow ${styles.boardHeroInner}`}>
          <span className={styles.boardIcon}>
            <Icon name={BOARD_ICON[board.kind]} size={30} />
          </span>
          <div style={{ flex: "1 1 420px", minWidth: 0 }}>
            <nav aria-label={dict.common.breadcrumb} className="muted" style={{ fontSize: 13 }}>
              <Link href={href("/")}>{dict.common.feed}</Link> / <Link href={href("/boards")}>{dict.common.boards}</Link>
            </nav>
            <h1 className="page-title" style={{ color: "var(--text)", margin: "2px 0 4px" }}>
              {text.name}
            </h1>
            <p className="text-2" style={{ margin: 0, maxWidth: 640 }}>
              {text.description}
            </p>
          </div>
          {cta && (
            <Link className="btn btn-primary" href={cta.href}>
              {cta.label}
            </Link>
          )}
        </div>
      </section>
      <Columns
        nav={false}
        aside={
          <>
            <BoardRules rules={text.rules} />
            {board.mirror && (
              <section className="card card-pad stack" style={{ gap: 8, fontSize: 14 }}>
                <h2 style={{ margin: 0, fontSize: 15 }}>{dict.board.source}</h2>
                <p className="text-2" style={{ margin: 0 }}>
                  {fmt(dict.board.mirrorNote, { source: text.mirrorLabel ?? "" })}
                </p>
                <a href={`https://github.com/${board.mirror.owner}/${board.mirror.repo}`}>{dict.board.viewRepo}</a>
              </section>
            )}
            <Leaderboard />
            <HotTags />
          </>
        }
      >
        {!hasCategory && (
          <p className="notice tone-amber" style={{ margin: 0 }}>
            <Icon name="info" className="ico-sm" />
            <span>
              {fmt(dict.board.noCategory, { category: board.discussionCategory, mirror: board.mirror ? dict.board.noCategoryMirror : "" })}
            </span>
          </p>
        )}
        <BoardBody board={board} searchParams={searchParams} />
      </Columns>
    </>
  );
}

/**
 * Loading state chosen per board. Every slug comes from generateStaticParams, so
 * this resolves while prerendering and each board's static shell gets its own
 * skeleton (the outer, generic fallback is only for slugs that aren't boards).
 * Mirror boards (Weekly, Jobs) sync whole source repos and are always many
 * screens long, so their skeleton reserves a screen: the footer starts below the
 * fold instead of being pushed down on screen when the list streams in. The
 * other boards can be nearly empty and end above the fold, where a tall
 * placeholder would pull the footer up instead, so they keep the short one.
 */
async function BoardSkeleton({ params }: { params: PageProps<"/[lang]/c/[slug]">["params"] }) {
  const { slug } = await params;
  return (
    <div className="container-narrow page">
      <FeedSkeleton fillViewport={Boolean(getBoard(slug)?.mirror)} />
    </div>
  );
}

export default function BoardPage(props: PageProps<"/[lang]/c/[slug]">) {
  return (
    <Suspense fallback={<div className="container-narrow page"><FeedSkeleton /></div>}>
      <Suspense fallback={<BoardSkeleton params={props.params} />}>
        <BoardView params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </Suspense>
  );
}
