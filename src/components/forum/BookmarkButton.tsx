"use client";

import { Icon } from "@/components/Icon";
import { bookmarkHref, toggleBookmark, useBookmarks } from "@/lib/bookmarks";
import { useI18n } from "@/lib/i18n/client";

export function BookmarkButton({
  number,
  href,
  title,
  board,
  withLabel = false,
}: {
  number: number;
  href?: string;
  title: string;
  board: string;
  withLabel?: boolean;
}) {
  const key = bookmarkHref({ number, href });
  const saved = useBookmarks().some((b) => bookmarkHref(b) === key);
  const { t } = useI18n();
  return (
    <button
      type="button"
      className={withLabel ? "btn btn-quiet" : "icon-btn"}
      style={withLabel ? undefined : { width: 36, height: 36, color: saved ? "var(--grape)" : undefined }}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : saved ? t.bookmarks.unsave : t.bookmarks.save}
      onClick={() => toggleBookmark({ number, href, title, board })}
    >
      <Icon name="bookmark" size={16} />
      {withLabel && (saved ? t.bookmarks.saved : t.bookmarks.save)}
    </button>
  );
}
