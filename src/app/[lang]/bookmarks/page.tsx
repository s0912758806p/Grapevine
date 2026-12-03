import type { Metadata } from "next";
import { BookmarkList } from "@/components/forum/BookmarkList";
import { Columns } from "@/components/layout/Columns";
import { getI18n } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "我的收藏", robots: { index: false } };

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
