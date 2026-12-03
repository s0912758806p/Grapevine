/**
 * Right-rail widgets for the feed and board pages: weekly leaderboard, hot
 * tags, weekly reading club and next meetup. Each fetches its own cached data.
 */
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { getHotTags, getLeaderboard, listThreads } from "@/lib/forum";
import { threadPath } from "@/lib/forum/paths";
import { cityLabel } from "@/lib/i18n/labels";
import { plural } from "@/lib/i18n/format";
import { getI18n, getLocale } from "@/lib/i18n/server";
import { levelLabel } from "@/lib/levels";
import { Avatar } from "./bits";
import styles from "./forum.module.css";

export async function Leaderboard() {
  const [leaders, { locale, t, href }] = await Promise.all([getLeaderboard(await getLocale()), getI18n()]);
  if (leaders.length === 0) return null;
  return (
    <section className={`card ${styles.widget}`} aria-labelledby="leaders-h">
      <h2 id="leaders-h" className={styles.widgetTitle}>
        <Icon name="flame" className="ico" />
        {t.sidebar.leaders}
      </h2>
      <ol className={styles.leaders}>
        {leaders.map((entry, i) => (
          <li key={entry.member.login}>
            <span className={styles.rank}>{i + 1}</span>
            <Avatar member={entry.member} />
            <span style={{ flex: 1, minWidth: 0 }}>
              <Link href={href(`/u/${entry.member.login}`)} style={{ display: "block", fontSize: 14, fontWeight: 600, color: "var(--text)" }}>
                {entry.member.name}
              </Link>
              <span className="muted" style={{ fontSize: 12 }}>
                {levelLabel(t, entry.xp)}
              </span>
            </span>
            <span className="text-2" style={{ fontSize: 13 }}>
              {plural(locale, entry.replies, t.common.replies)}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export async function HotTags() {
  const [tags, { t, href }] = await Promise.all([getHotTags(await getLocale()), getI18n()]);
  if (tags.length === 0) return null;
  return (
    <section className={`card ${styles.widget}`} aria-labelledby="tags-h">
      <h2 id="tags-h" className={styles.widgetTitle}>
        {t.sidebar.hotTags}
      </h2>
      <div className="row" style={{ gap: 8 }}>
        {tags.map((tag) => (
          <Link key={tag} href={href(`/search?tag=${encodeURIComponent(tag)}`)} className="tag" style={{ fontSize: 13, padding: "4px 10px" }}>
            #{tag}
          </Link>
        ))}
      </div>
    </section>
  );
}

export async function WeeklyCard() {
  const [[latest], { t, href }] = await Promise.all([listThreads({ board: "weekly", sort: "new", limit: 1 }, await getLocale()), getI18n()]);
  return (
    <section className={`card ${styles.widget} stack`} style={{ gap: 8 }}>
      <span className="chip tone-amber" style={{ alignSelf: "flex-start" }}>
        {t.sidebar.weekly}
      </span>
      <h2 style={{ margin: 0, fontSize: 15 }}>{latest ? latest.title : t.sidebar.weeklyFallback}</h2>
      <p className="text-2" style={{ margin: 0, fontSize: 13 }}>
        {t.sidebar.weeklyBody}
      </p>
      <Link href={href(latest ? threadPath(latest) : "/c/weekly")} style={{ fontSize: 14, fontWeight: 600 }}>
        {t.sidebar.weeklyCta}
      </Link>
    </section>
  );
}

export async function NextMeetup() {
  const [[next], { t, href }] = await Promise.all([listThreads({ board: "meetups", sort: "new", limit: 1 }, await getLocale()), getI18n()]);
  if (!next?.meetup) return null;
  return (
    <section className={`card ${styles.widget} stack`} style={{ gap: 8 }}>
      <span className="chip tone-sky" style={{ alignSelf: "flex-start" }}>
        {t.sidebar.meetup}
      </span>
      <h2 style={{ margin: 0, fontSize: 15 }}>
        <Link href={href(`/t/${next.number}`)} style={{ color: "var(--text)" }}>
          {next.title}
        </Link>
      </h2>
      <p className="text-2 row" style={{ margin: 0, fontSize: 13, gap: 6 }}>
        <Icon name="mapPin" size={16} />
        {cityLabel(t, next.meetup.city)} · {next.meetup.when} · {next.meetup.venue}
      </p>
      <Link href={href("/meetups")} style={{ fontSize: 14, fontWeight: 600 }}>
        {t.sidebar.meetupCta}
      </Link>
    </section>
  );
}

export async function BoardRules({ rules }: { rules: readonly string[] }) {
  const { t } = await getI18n();
  return (
    <section className={`card ${styles.widget}`} aria-labelledby="rules-h">
      <h2 id="rules-h" className={styles.widgetTitle}>
        {t.sidebar.rules}
      </h2>
      <ol className="text-2" style={{ margin: 0, paddingLeft: 20, fontSize: 14, display: "flex", flexDirection: "column", gap: 6 }}>
        {rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ol>
    </section>
  );
}
