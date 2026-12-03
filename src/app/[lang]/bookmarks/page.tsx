import type { Metadata } from "next";
import { BookmarkList } from "@/components/forum/BookmarkList";
import { Columns } from "@/components/layout/Columns";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({ locale, dict: t, path: "/bookmarks", title: t.meta.bookmarksTitle, noindex: true });
}

export default async function BookmarksPage() {
  const { t } = await getI18n();
  return (
    <Columns>
      <div>
        <h1 className="page-title">{t.bookmarks.title}</h1>
        <p className="page-sub">{t.bookmarks.subtitle}</p>
      </div>
      <BookmarkList />
    </Columns>
  );
}
