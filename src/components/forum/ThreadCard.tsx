/**
 * Feed card for a thread (design: 首頁動態牆). Server component; only the
 * bookmark toggle and relative time hydrate on the client.
 */
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { threadPath } from "@/lib/forum/paths";
import { upCount } from "@/lib/forum/query";
import type { Thread } from "@/lib/forum/types";
import { getI18n } from "@/lib/i18n/server";
import { Avatar, BoardChip, SolvedChip } from "./bits";
import { BookmarkButton } from "./BookmarkButton";
import { RelativeTime } from "./RelativeTime";
import styles from "./forum.module.css";

export async function ThreadCard({ thread, showBoard = true }: { thread: Thread; showBoard?: boolean }) {
  const { t, href: localized } = await getI18n();
  const href = localized(threadPath(thread));
  return (
    <article className={`card ${styles.threadCard}`}>
      <div className="row" style={{ gap: 8 }}>
        {showBoard && <BoardChip slug={thread.board} link />}
        {thread.solved && <SolvedChip />}
        {thread.poll && (
          <span className="chip tone-neutral">
            <Icon name="poll" size={14} />
            {t.feed.poll}
          </span>
        )}
        {thread.tags.map((tag) => (
          <Link key={tag} href={localized(`/search?tag=${encodeURIComponent(tag)}`)} className="tag">
            #{tag}
          </Link>
        ))}
      </div>
      <h2 className={styles.threadTitle}>
        <Link href={href}>{thread.title}</Link>
      </h2>
      <p className={styles.excerpt}>{thread.excerpt}</p>
      <div className={styles.meta}>
        <Avatar member={thread.author} anonymous={thread.anonymous} />
        <span className="text-2" style={{ fontWeight: 600 }}>
          {thread.anonymous ? t.common.anonymous : thread.author.name}
        </span>
        <span aria-hidden="true">·</span>
        <RelativeTime iso={thread.createdAt} />
        <span className={styles.metaRight}>
          <span className={styles.stat}>
            <Icon name="up" size={16} />
            <span className="sr-only">{t.feed.ups}</span>
            {upCount(thread.reactions)}
          </span>
          <span className={styles.stat}>
            <Icon name="chat" size={16} />
            <span className="sr-only">{t.feed.repliesSr}</span>
            {thread.replyCount}
          </span>
          <BookmarkButton number={thread.number} href={thread.href} title={thread.title} board={thread.board} />
        </span>
      </div>
    </article>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="card empty">
      <strong>{title}</strong>
      <span style={{ fontSize: 14 }}>{body}</span>
    </div>
  );
}
