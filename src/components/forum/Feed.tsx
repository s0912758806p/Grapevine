/**
 * Sortable thread list used by the home feed and board pages. Sort state lives
 * in the URL (?sort=) so every view is linkable and crawlable.
 */
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { listThreads } from "@/lib/forum";
import { getI18n, getLocale } from "@/lib/i18n/server";
import { SORTS } from "@/lib/forum/query";
import { fmt } from "@/lib/i18n/format";
import type { SortKey } from "@/lib/forum/types";
import { EmptyState, ThreadCard } from "./ThreadCard";
import styles from "./forum.module.css";

export async function SortTabs({ basePath, current, extra = "" }: { basePath: string; current: SortKey; extra?: string }) {
  const { t, href } = await getI18n();
  const base = href(basePath);
  return (
    <nav aria-label={t.feed.sortLabel} className="seg-group">
      {SORTS.map((s) => (
        <Link
          key={s}
          href={s === "hot" ? `${base}${extra ? `?${extra}` : ""}` : `${base}?sort=${s}${extra ? `&${extra}` : ""}`}
          className="seg"
          aria-current={s === current ? "page" : undefined}
          scroll={false}
        >
          {t.feed.sort[s]}
        </Link>
      ))}
    </nav>
  );
}

export async function ThreadList({ board, sort, showBoard = true }: { board?: string; sort: SortKey; showBoard?: boolean }) {
  const [all, { t }] = await Promise.all([listThreads({ board, sort }, await getLocale()), getI18n()]);
  const threads = all.filter((th) => !th.pinned);
  if (threads.length === 0) {
    if (!board) return <SyncedFallback />;
    return (
      <EmptyState
        title={t.feed.emptyTitle}
        body={sort === "open" ? t.feed.emptyOpen : t.feed.emptyOther}
      />
    );
  }
  return (
    <>
      {threads.map((t) => (
        <ThreadCard key={t.number} thread={t} showBoard={showBoard} />
      ))}
    </>
  );
}

const FALLBACK_PER_BOARD = 4;

/**
 * Home feed when the forum has no discussions yet: rather than an empty page,
 * show the newest items synced from the Weekly and Jobs source repos (clearly
 * labelled as synced), so a first-time visitor still sees how the feed works.
 */
async function SyncedFallback() {
  const [weekly, jobs] = await Promise.all([listThreads({ board: "weekly", sort: "new" }, await getLocale()), listThreads({ board: "jobs", sort: "new" }, await getLocale())]);
  const synced = [...weekly.slice(0, FALLBACK_PER_BOARD), ...jobs.slice(0, FALLBACK_PER_BOARD)];
  const { t } = await getI18n();
  return (
    <>
      <EmptyState title={t.feed.syncedTitle} body={t.feed.syncedBody} />
      {synced.map((th) => (
        <ThreadCard key={`${th.board}-${th.number}`} thread={th} showBoard />
      ))}
    </>
  );
}

export async function PinnedThreads({ board = "announcements" }: { board?: string }) {
  const [all, { t, href }] = await Promise.all([listThreads({ board, sort: "new" }, await getLocale()), getI18n()]);
  const pinned = all.filter((th) => th.pinned);
  return (
    <>
      {pinned.map((th) => (
        <article key={th.number} className={`card ${styles.pinned}`}>
          <Icon name="pin" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <Link href={href(`/t/${th.number}`)}>{fmt(t.feed.pinned, { title: th.title })}</Link>
            <p className="text-2" style={{ margin: "2px 0 0", fontSize: 13 }}>
              {th.excerpt}
            </p>
          </div>
        </article>
      ))}
    </>
  );
}

/**
 * Loading placeholder for a streamed thread list. With `fillViewport` it is at
 * least one viewport tall, so whatever follows it in the static shell (the home
 * page's sidebar, which sits below the feed on mobile, and the footer) starts
 * below the fold and isn't pushed down on screen when the much taller real feed
 * streams in (that push was the mobile layout shift on the home page and the
 * mirror boards). Only for feeds that reliably fill the screen (the home feed,
 * mirror boards): a short result would pull that content up instead.
 */
export async function FeedSkeleton({ fillViewport = false }: { fillViewport?: boolean }) {
  const { t } = await getI18n();
  return (
    <div className={fillViewport ? `stack ${styles.skeletonFill}` : "stack"} aria-busy="true" aria-label={t.common.loading}>
      {[0, 1, 2].map((i) => (
        <div key={i} className={`card ${styles.threadCard}`}>
          <div style={{ width: "30%", height: 20, borderRadius: 6, background: "var(--surface-2)" }} />
          <div style={{ width: "90%", height: 18, borderRadius: 6, background: "var(--surface-2)" }} />
          <div style={{ width: "70%", height: 16, borderRadius: 6, background: "var(--surface-2)" }} />
        </div>
      ))}
    </div>
  );
}
