import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Composer, type ComposerBoard } from "@/components/forum/Composer";
import { SignInPrompt } from "@/components/forum/Interactive";
import { Columns } from "@/components/layout/Columns";
import { BOARDS } from "@/lib/boards";
import { dataSource, getBoardStatus } from "@/lib/forum";
import { MEETUP_CITIES } from "@/lib/forum/meta";
import { newThreadReturnTo } from "@/lib/github/return-to";
import { boardText, cityLabel } from "@/lib/i18n/labels";
import { rich } from "@/lib/i18n/rich";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getI18n } from "@/lib/i18n/server";
import { getViewer } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({ locale, dict: t, path: "/new", title: t.meta.newTitle, noindex: true });
}

async function ComposerForViewer({ searchParams }: { searchParams: PageProps<"/[lang]/new">["searchParams"] }) {
  const [sp, status, viewer, { locale, t }] = await Promise.all([searchParams, getBoardStatus(), getViewer(), getI18n()]);
  const requested = typeof sp.board === "string" ? sp.board : "";

  if (dataSource() === "github" && !viewer) {
    return <SignInPrompt returnTo={newThreadReturnTo(locale, requested)}>{t.newThread.signInFirst}</SignInPrompt>;
  }

  const boards: ComposerBoard[] = BOARDS.map((b) => ({
    slug: b.slug,
    name: boardText(t, b.slug).name,
    hint: boardText(t, b.slug).hint,
    kind: b.kind,
    disabledReason: b.maintainersOnly
      ? t.newThread.maintainersOnly
      : b.kind === "anonymous"
        ? t.newThread.anonClosed
        : status[b.slug] === false
          ? t.newThread.noCategory
          : undefined,
  }));
  const initial = boards.find((b) => b.slug === requested && !b.disabledReason)?.slug ?? boards.find((b) => !b.disabledReason)?.slug ?? "qa";
  return <Composer key={initial} initialBoard={initial} boards={boards} cities={Object.keys(MEETUP_CITIES).map((c) => ({ value: c, label: cityLabel(t, c) }))} />;
}

export default async function NewThreadPage(props: PageProps<"/[lang]/new">) {
  const { t, href } = await getI18n();
  return (
    <Columns
      nav={false}
      aside={
        <>
          <section className="card card-pad" style={{ fontSize: 14 }}>
            <h2 style={{ margin: "0 0 10px", fontSize: 15 }}>{t.newThread.tipsTitle}</h2>
            <ol className="text-2" style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 6 }}>
              {t.newThread.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ol>
          </section>
          <section className="card card-pad text-2" style={{ fontSize: 13 }}>
            {rich(t.newThread.note, { search: <Link href={href("/search")}>{t.newThread.noteSearch}</Link> })}
          </section>
        </>
      }
    >
      <div className="row">
        <Link href={href("/")} className="btn btn-quiet">
          {t.common.back}
        </Link>
        <h1 className="page-title">{t.newThread.title}</h1>
      </div>
      <Suspense fallback={null}>
        <ComposerForViewer searchParams={props.searchParams} />
      </Suspense>
    </Columns>
  );
}
