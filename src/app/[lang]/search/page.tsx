import type { Metadata } from "next";
import { Suspense } from "react";
import { FeedSkeleton } from "@/components/forum/Feed";
import { EmptyState, ThreadCard } from "@/components/forum/ThreadCard";
import { Columns } from "@/components/layout/Columns";
import { listThreads } from "@/lib/forum";
import { fmt, plural } from "@/lib/i18n/format";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getI18n, getLocale } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({ locale, dict: t, path: "/search", title: t.meta.searchTitle, noindex: true });
}

async function Results({ searchParams }: { searchParams: PageProps<"/[lang]/search">["searchParams"] }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const tag = typeof sp.tag === "string" ? sp.tag.trim() : "";
  const { locale, t } = await getI18n();
  if (!q && !tag) {
    return <EmptyState title={t.searchPage.promptTitle} body={t.searchPage.promptBody} />;
  }
  const results = await listThreads({ q: q || undefined, tag: tag || undefined, sort: "new" }, await getLocale());
  const label = tag ? `#${tag}` : fmt(t.searchPage.query, { q });
  return (
    <>
      <p className="text-2" style={{ margin: 0 }} aria-live="polite">
        {plural(locale, results.length, t.searchPage.found, { label })}
      </p>
      {results.length === 0 ? (
        <EmptyState title={t.searchPage.noneTitle} body={t.searchPage.noneBody} />
      ) : (
        results.map((t) => <ThreadCard key={t.number} thread={t} />)
      )}
    </>
  );
}

async function SearchForm({ searchParams }: { searchParams: PageProps<"/[lang]/search">["searchParams"] }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const { t, href } = await getI18n();
  return (
    <form action={href("/search")} role="search" className="row" style={{ flexWrap: "nowrap" }}>
      <label htmlFor="search-q" className="sr-only">
        {t.searchPage.keyword}
      </label>
      <input id="search-q" name="q" type="search" className="field" defaultValue={q} placeholder={t.search.placeholder} />
      <button type="submit" className="btn btn-primary">
        {t.searchPage.submit}
      </button>
    </form>
  );
}

export default async function SearchPage(props: PageProps<"/[lang]/search">) {
  const { t } = await getI18n();
  return (
    <Columns>
      <h1 className="page-title">{t.searchPage.title}</h1>
      <Suspense fallback={null}>
        <SearchForm searchParams={props.searchParams} />
      </Suspense>
      <Suspense fallback={<FeedSkeleton />}>
        <Results searchParams={props.searchParams} />
      </Suspense>
    </Columns>
  );
}
