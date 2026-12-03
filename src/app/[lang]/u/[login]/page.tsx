import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { Avatar } from "@/components/forum/bits";
import { FeedSkeleton } from "@/components/forum/Feed";
import { EmptyState, ThreadCard } from "@/components/forum/ThreadCard";
import styles from "@/components/forum/forum.module.css";
import { Columns } from "@/components/layout/Columns";
import { getLeaderboard, getProfile } from "@/lib/forum";
import { upCount } from "@/lib/forum/query";
import { fmt } from "@/lib/i18n/format";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getI18n, getLocale } from "@/lib/i18n/server";
import { badgesFor, levelFor, levelTitle, xpFromStats } from "@/lib/levels";

// Prerender active members; Cache Components needs at least one entry (see /t/[number]).
export async function generateStaticParams() {
  try {
    const leaders = await getLeaderboard();
    if (leaders.length > 0) return leaders.map((l) => ({ login: l.member.login }));
  } catch (err) {
    console.warn("Could not list members for prerendering:", err instanceof Error ? err.message : err);
  }
  return [{ login: "grapevine" }];
}

export async function generateMetadata(props: PageProps<"/[lang]/u/[login]">): Promise<Metadata> {
  const { login } = await props.params;
  const profile = await getProfile(login, await getLocale());
  if (!profile) return {};
  const { locale, t } = await getI18n();
  const { member } = profile;
  return pageMetadata({
    locale,
    dict: t,
    path: `/u/${member.login}`,
    title: fmt(t.meta.profileTitle, { name: member.name, login: member.login }),
    description: member.bio || undefined,
  });
}

const HEAT = ["var(--hm0)", "var(--hm1)", "var(--hm2)", "var(--hm3)", "var(--hm4)"];
const heatLevel = (n: number) => (n === 0 ? 0 : n <= 1 ? 1 : n <= 3 ? 2 : n <= 6 ? 3 : 4);

async function ProfileView({ params }: { params: PageProps<"/[lang]/u/[login]">["params"] }) {
  const { login } = await params;
  const profile = await getProfile(decodeURIComponent(login), await getLocale());
  if (!profile) notFound();
  const { member, stats } = profile;
  const level = levelFor(xpFromStats(stats));
  const { t: dict } = await getI18n();
  const topUps = Math.max(0, ...profile.threads.map((t) => upCount(t.reactions)));
  const badges = badgesFor(stats, topUps);
  const statItems = [
    { label: dict.profile.threads, value: stats.threads },
    { label: dict.profile.replies, value: stats.replies },
    { label: dict.profile.accepted, value: stats.accepted },
    { label: dict.profile.ups, value: stats.upsReceived },
  ];

  return (
    <Columns nav={false}>
      <section className="card card-pad row" style={{ gap: 24, padding: 24 }}>
        <Avatar member={member} size={96} />
        <div style={{ flex: "1 1 320px", minWidth: 0 }} className="stack">
          <div className="row">
            <h1 className="page-title">{member.name}</h1>
            <span className="muted">@{member.login}</span>
            <span className="chip tone-grape">
              Lv.{level.level} {levelTitle(dict, level.level)}
            </span>
          </div>
          {member.bio && (
            <p className="text-2" style={{ margin: 0 }}>
              {member.bio}
            </p>
          )}
          <div style={{ maxWidth: 420 }}>
            <div className="row text-2" style={{ justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
              <span>{level.next ? fmt(dict.profile.toNext, { level: level.next.level, title: levelTitle(dict, level.next.level) }) : dict.profile.maxLevel}</span>
              <span>{level.next ? fmt(dict.profile.remaining, { n: level.next.remaining }) : fmt(dict.profile.xp, { n: level.xp })}</span>
            </div>
            <div className={styles.progress} role="progressbar" aria-label={dict.profile.progress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={level.progress}>
              <div className={styles.progressFill} style={{ width: `${level.progress}%` }} />
            </div>
          </div>
        </div>
        <a className="btn" href={`https://github.com/${member.login}`}>
          <Icon name="github" />
          {dict.profile.githubProfile}
        </a>
      </section>

      <div className="grid-4">
        {statItems.map((s) => (
          <div key={s.label} className="card card-pad">
            <div className="muted" style={{ fontSize: 13 }}>
              {s.label}
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.3 }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="cols" style={{ gap: 20 }}>
        <div className="col-main" style={{ gap: 20 }}>
          <section className="card card-pad">
            <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
              <h2 style={{ margin: 0, fontSize: 15 }}>{dict.profile.activity}</h2>
              <span className="muted row" style={{ fontSize: 12, gap: 4 }} aria-hidden="true">
                {dict.profile.less}
                {HEAT.map((c) => (
                  <span key={c} className={styles.cell} style={{ background: c }} />
                ))}
                {dict.profile.more}
              </span>
            </div>
            <div role="img" aria-label={dict.profile.heatmap} style={{ overflowX: "auto" }}>
              <div className={styles.heatmap}>
                {profile.activity.map((n, i) => (
                  <span key={i} className={styles.cell} style={{ background: HEAT[heatLevel(n)] }} />
                ))}
              </div>
            </div>
          </section>
          <section className="stack">
            <h2 style={{ margin: 0, fontSize: 18 }}>{dict.profile.threadsTitle}</h2>
            {profile.threads.length === 0 ? (
              <EmptyState title={dict.profile.noThreadsTitle} body={dict.profile.noThreadsBody} />
            ) : (
              profile.threads.map((t) => <ThreadCard key={t.number} thread={t} />)
            )}
          </section>
        </div>
        <section className={`card ${styles.widget} col-aside`} style={{ display: "block" }} aria-labelledby="badges-h">
          <h2 id="badges-h" style={{ margin: "0 0 4px", fontSize: 15 }}>
            {dict.profile.badges}
          </h2>
          <p className="muted" style={{ margin: "0 0 14px", fontSize: 13 }}>
            {dict.profile.badgesNote}
          </p>
          <ul className="grid-2" style={{ listStyle: "none", margin: 0, padding: 0, gap: 10 }}>
            {badges.map((b) => (
              <li key={b.id} className={`${styles.badge} ${b.earned ? "" : styles.badgeLocked}`}>
                <span className={styles.badgeIcon}>
                  <Icon name="star" />
                </span>
                <span style={{ fontSize: 14, fontWeight: 700 }}>{dict.badges[b.id].name}</span>
                <span className="text-2" style={{ fontSize: 12 }}>
                  {dict.badges[b.id].description}
                </span>
                <span className="sr-only">{b.earned ? dict.profile.earned : dict.profile.locked}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Columns>
  );
}

export default function ProfilePage(props: PageProps<"/[lang]/u/[login]">) {
  return (
    <Suspense fallback={<div className="container-narrow page"><FeedSkeleton /></div>}>
      <ProfileView params={props.params} />
    </Suspense>
  );
}
