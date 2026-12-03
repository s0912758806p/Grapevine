import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { FeedSkeleton, PinnedThreads, SortTabs, ThreadList } from "@/components/forum/Feed";
import { HotTags, Leaderboard, NextMeetup, WeeklyCard } from "@/components/forum/Sidebar";
import { Columns } from "@/components/layout/Columns";
import { BOARDS } from "@/lib/boards";
import { parseSort } from "@/lib/forum/query";
import { boardText } from "@/lib/i18n/labels";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({ locale, dict: t, path: "/" });
}

async function Feed({ searchParams }: { searchParams: PageProps<"/[lang]">["searchParams"] }) {
  const sort = parseSort((await searchParams).sort);
  const { t } = await getI18n();
  return (
    <>
      <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-end", gap: 16 }}>
        <div>
          <h1 className="page-title">{t.feed.title}</h1>
          <p className="page-sub">{t.feed.subtitle}</p>
        </div>
        <SortTabs basePath="/" current={sort} />
      </div>
      <PinnedThreads />
      <ThreadList sort={sort} />
    </>
  );
}

export default async function HomePage(props: PageProps<"/[lang]">) {
  const { t, href } = await getI18n();
  return (
    <Columns
      aside={
        <>
          <Leaderboard />
          <HotTags />
          <WeeklyCard />
          <NextMeetup />
        </>
      }
    >
      <nav aria-label={t.common.boards} className="mobile-only" style={{ overflowX: "auto", margin: "0 -16px", padding: "0 16px" }}>
        <div style={{ display: "flex", gap: 8, width: "max-content" }}>
          {BOARDS.map((b) => (
            <Link key={b.slug} href={href(`/c/${b.slug}`)} className="pill">
              {boardText(t, b.slug).name}
            </Link>
          ))}
        </div>
      </nav>
      <Suspense fallback={<FeedSkeleton fillViewport />}>
        <Feed searchParams={props.searchParams} />
      </Suspense>
    </Columns>
  );
}
