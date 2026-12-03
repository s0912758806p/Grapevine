import type { Metadata } from "next";
import Link from "next/link";
import { Columns } from "@/components/layout/Columns";
import { BOARDS } from "@/lib/boards";
import { boardText } from "@/lib/i18n/labels";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({ locale, dict: t, path: "/boards", title: t.meta.boardsTitle, description: t.meta.boardsDescription });
}

export default async function BoardsPage() {
  const { t, href } = await getI18n();
  return (
    <Columns>
      <h1 className="page-title">{t.board.allBoards}</h1>
      <ul className="grid-2" style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {BOARDS.map((b) => ({ ...b, ...boardText(t, b.slug) })).map((b) => (
          <li key={b.slug} className="card card-pad stack" style={{ gap: 6 }}>
            <span className={`chip tone-${b.tone}`} style={{ alignSelf: "flex-start" }}>
              {b.hint}
            </span>
            <Link href={href(`/c/${b.slug}`)} style={{ fontWeight: 700, fontSize: 17, color: "var(--text)" }}>
              {b.name}
            </Link>
            <p className="text-2" style={{ margin: 0, fontSize: 14 }}>
              {b.description}
            </p>
          </li>
        ))}
      </ul>
    </Columns>
  );
}
