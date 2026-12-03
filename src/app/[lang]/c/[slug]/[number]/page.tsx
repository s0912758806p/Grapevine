/**
 * Mirrored item (週刊共讀 from ruanyf/weekly, 職缺 from f2etw/jobs). Read-only:
 * the original issue lives in another repo, so comments happen on GitHub, and
 * members can start a forum discussion about it in the same board.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { Avatar, BoardChip, Markdown } from "@/components/forum/bits";
import { BookmarkButton } from "@/components/forum/BookmarkButton";
import { FeedSkeleton } from "@/components/forum/Feed";
import { RelativeTime } from "@/components/forum/RelativeTime";
import styles from "@/components/forum/forum.module.css";
import { Columns } from "@/components/layout/Columns";
import { BOARDS, getBoard } from "@/lib/boards";
import { getMirrorThread, listThreads } from "@/lib/forum";
import { boardText, jobCompany, jobPay, jobPlace } from "@/lib/i18n/labels";
import { fmt } from "@/lib/i18n/format";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getI18n } from "@/lib/i18n/server";

export async function generateStaticParams() {
  const params: { slug: string; number: string }[] = [];
  for (const board of BOARDS.filter((b) => b.mirror)) {
    try {
      const items = (await listThreads({ board: board.slug, sort: "new", limit: 10 })).filter((t) => t.external);
      params.push(...items.map((t) => ({ slug: board.slug, number: String(t.number) })));
    } catch (err) {
      console.warn(`Could not list ${board.slug} for prerendering:`, err instanceof Error ? err.message : err);
    }
  }
  // Cache Components needs at least one entry; the placeholder renders "not found".
  return params.length > 0 ? params : [{ slug: "weekly", number: "1" }];
}

async function load(params: PageProps<"/[lang]/c/[slug]/[number]">["params"]) {
  const { slug, number } = await params;
  const n = Number(number);
  if (!getBoard(slug)?.mirror || !Number.isInteger(n) || n <= 0) return null;
  return getMirrorThread(slug, n);
}

export async function generateMetadata(props: PageProps<"/[lang]/c/[slug]/[number]">): Promise<Metadata> {
  const item = await load(props.params);
  if (!item) return {};
  const { locale, t } = await getI18n();
  return pageMetadata({ locale, dict: t, path: item.href ?? `/c/${item.board}/${item.number}`, title: item.title, description: item.excerpt, type: "article", publishedTime: item.createdAt });
}

async function MirrorView({ params }: { params: PageProps<"/[lang]/c/[slug]/[number]">["params"] }) {
  const item = await load(params);
  if (!item) notFound();
  const board = getBoard(item.board)!;
  const { t: dict, href } = await getI18n();
  const text = boardText(dict, board.slug);
  return (
    <Columns
      nav={false}
      aside={
        <section className={`card ${styles.widget} stack`} style={{ gap: 10, fontSize: 14 }}>
          <h2 style={{ margin: 0, fontSize: 15 }}>{dict.thread.mirrorSource}</h2>
          <p className="text-2" style={{ margin: 0 }}>
            {fmt(dict.thread.mirrorNote, { source: text.mirrorLabel ?? "" })}
          </p>
          {item.url && (
            <a className="btn" href={item.url}>
              <Icon name="github" />
              {fmt(dict.thread.commentOnGitHub, { n: item.replyCount })}
            </a>
          )}
          <Link className="btn btn-primary" href={href("/new?board=general")}>
            {dict.thread.discussHere}
          </Link>
          <BookmarkButton number={item.number} href={item.href} title={item.title} board={item.board} withLabel />
        </section>
      }
    >
      <nav aria-label={dict.common.breadcrumb} className="muted row" style={{ fontSize: 14, gap: 8 }}>
        <Link href={href("/")}>{dict.common.feed}</Link>
        <span aria-hidden="true">/</span>
        <Link href={href(`/c/${board.slug}`)}>{text.name}</Link>
      </nav>
      <div className="row" style={{ gap: 8 }}>
        <BoardChip slug={board.slug} link />
        {item.tags.map((g) => (
          <span key={g} className="tag">
            #{g}
          </span>
        ))}
      </div>
      <h1 className="page-title">{item.title}</h1>
      <article className={`card ${styles.post}`}>
        <div className={styles.postHead}>
          <Avatar member={item.author} size={32} />
          <span style={{ fontWeight: 700 }}>{item.author.name}</span>
          <span className="muted" style={{ fontSize: 13 }}>
            <RelativeTime iso={item.createdAt} prefix={dict.common.postedAt} />
          </span>
        </div>
        {item.job && (
          <dl className="row text-2" style={{ gap: 18, fontSize: 14, margin: "0 0 12px" }}>
            <div><dt className="muted" style={{ display: "inline" }}>{dict.thread.company} </dt><dd style={{ display: "inline", margin: 0 }}>{jobCompany(dict, item.job)}</dd></div>
            <div><dt className="muted" style={{ display: "inline" }}>{dict.thread.place} </dt><dd style={{ display: "inline", margin: 0 }}>{jobPlace(dict, item.job.place)}</dd></div>
            <div><dt className="muted" style={{ display: "inline" }}>{dict.thread.pay} </dt><dd style={{ display: "inline", margin: 0 }}>{jobPay(dict, item.job)}</dd></div>
          </dl>
        )}
        <Markdown source={item.body || dict.thread.noBody} />
      </article>
    </Columns>
  );
}

export default function MirrorPage(props: PageProps<"/[lang]/c/[slug]/[number]">) {
  return (
    <Suspense fallback={<div className="container-narrow page"><FeedSkeleton /></div>}>
      <MirrorView params={props.params} />
    </Suspense>
  );
}
