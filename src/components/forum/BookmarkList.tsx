"use client";

import Link from "next/link";
import { bookmarkHref, removeBookmark, useBookmarks } from "@/lib/bookmarks";
import { getBoard } from "@/lib/boards";
import { useI18n } from "@/lib/i18n/client";
import { RelativeTime } from "./RelativeTime";

export function BookmarkList() {
  const bookmarks = useBookmarks();
  const { t, href } = useI18n();
  if (bookmarks.length === 0) {
    return (
      <div className="card empty">
        <strong>{t.bookmarks.emptyTitle}</strong>
        <span style={{ fontSize: 14 }}>
          {t.bookmarks.emptyBody}
          <Link href={href("/")}>{t.common.backToFeed}</Link>
        </span>
      </div>
    );
  }
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0 }} className="stack">
      {bookmarks.map((b) => {
        const board = getBoard(b.board);
        const target = bookmarkHref(b);
        return (
          <li key={target} className="card card-pad row" style={{ flexWrap: "nowrap" }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              {board && <span className={`chip tone-${board.tone}`}>{t.boardNames[board.slug as keyof typeof t.boardNames]}</span>}
              <Link href={href(target)} style={{ display: "block", fontWeight: 700, color: "var(--text)", marginTop: 6 }}>
                {b.title}
              </Link>
              <span className="muted" style={{ fontSize: 13 }}>
                <RelativeTime iso={b.savedAt} prefix={t.bookmarks.savedAt} />
              </span>
            </div>
            <button type="button" className="btn btn-quiet" onClick={() => removeBookmark(target)}>
              {t.bookmarks.remove}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
