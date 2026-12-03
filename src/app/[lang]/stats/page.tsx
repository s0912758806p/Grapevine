import type { Metadata } from "next";
import styles from "@/components/forum/forum.module.css";
import { Columns } from "@/components/layout/Columns";
import { getBoard } from "@/lib/boards";
import { dataSource, getStats } from "@/lib/forum";
import { boardText } from "@/lib/i18n/labels";
import { fmt, plural } from "@/lib/i18n/format";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getI18n, getLocale } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({ locale, dict: t, path: "/stats", title: t.meta.statsTitle, description: t.meta.statsDescription });
}

export default async function StatsPage() {
  const [stats, { locale, t }] = await Promise.all([getStats(await getLocale()), getI18n()]);
  const maxDaily = Math.max(1, ...stats.daily);
  const maxBoard = Math.max(1, ...stats.repliesByBoard.map((b) => b.count));
  const kpis = [
    { label: t.stats.threadsThisWeek, value: String(stats.threadsThisWeek) },
    { label: t.stats.repliesThisWeek, value: String(stats.repliesThisWeek) },
    { label: t.stats.medianFirstReply, value: fmt(t.stats.hours, { n: stats.medianFirstReplyHours }) },
    { label: t.stats.qaSolvedRate, value: `${Math.round(stats.qaSolvedRate * 100)}%` },
  ];
  return (
    <Columns>
      <div>
        <span className="chip tone-grape">{t.stats.chip}</span>
        <h1 className="page-title" style={{ marginTop: 8 }}>
          {t.stats.title}
        </h1>
        <p className="page-sub">
          {t.stats.subtitle}
          {dataSource() === "fixtures" && t.stats.sample}
        </p>
      </div>
      <div className="grid-4">
        {kpis.map((k) => (
          <div key={k.label} className="card card-pad">
            <div className="muted" style={{ fontSize: 13 }}>
              {k.label}
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.3 }}>{k.value}</div>
          </div>
        ))}
      </div>
      <figure className="card card-pad" style={{ margin: 0 }}>
        <figcaption style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>{t.stats.daily}</figcaption>
        <div className={styles.bars} role="img" aria-label={fmt(t.stats.dailyAria, { list: stats.daily.join(t.common.listSep) })}>
          {stats.daily.map((n, i) => (
            <span key={i} className={styles.bar} style={{ height: `${(n / maxDaily) * 100}%` }} title={plural(locale, n, t.stats.dayThreads)} />
          ))}
        </div>
        <div className="row muted" style={{ justifyContent: "space-between", fontSize: 12, marginTop: 6 }}>
          <span>{t.stats.daysAgo}</span>
          <span>{t.stats.today}</span>
        </div>
      </figure>
      <figure className="card card-pad" style={{ margin: 0 }}>
        <figcaption style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>{t.stats.byBoard}</figcaption>
        <div className="stack" style={{ gap: 10 }}>
          {stats.repliesByBoard.map((b) => (
            <div key={b.board} className={styles.hbar}>
              <span className="text-2">{getBoard(b.board) ? boardText(t, b.board).name : b.board}</span>
              <span className={styles.progress} aria-hidden="true">
                <span className={styles.progressFill} style={{ display: "block", width: `${(b.count / maxBoard) * 100}%` }} />
              </span>
              <span style={{ textAlign: "right", fontWeight: 600 }}>{b.count}</span>
            </div>
          ))}
        </div>
      </figure>
    </Columns>
  );
}
