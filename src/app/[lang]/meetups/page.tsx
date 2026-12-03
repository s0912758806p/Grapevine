import type { Metadata } from "next";
import Link from "next/link";
import { MeetupMapLoader } from "@/components/forum/MeetupMapLoader";
import { Columns } from "@/components/layout/Columns";
import { listThreads } from "@/lib/forum";
import { plural } from "@/lib/i18n/format";
import { cityLabel } from "@/lib/i18n/labels";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getI18n, getLocale } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({ locale, dict: t, path: "/meetups", title: t.meta.meetupsTitle, description: t.meta.meetupsDescription });
}

export default async function MeetupsPage() {
  const [all, { locale, t, href }] = await Promise.all([listThreads({ board: "meetups", sort: "new" }, await getLocale()), getI18n()]);
  const meetups = all.filter((th) => th.meetup);
  const pins = meetups.map((th) => ({
    number: th.number,
    title: th.title,
    city: cityLabel(t, th.meetup!.city),
    when: th.meetup!.when,
    lat: th.meetup!.lat,
    lng: th.meetup!.lng,
  }));
  return (
    <Columns>
      <div>
        <span className="chip tone-sky">{t.meetups.chip}</span>
        <h1 className="page-title" style={{ marginTop: 8 }}>
          {t.meetups.title}
        </h1>
        <p className="page-sub">{t.meetups.subtitle}</p>
      </div>
      <div className="card" style={{ height: 420, overflow: "hidden", padding: 0 }}>
        <MeetupMapLoader pins={pins} />
      </div>
      <ul className="grid-2" style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {meetups.map((th) => (
          <li key={th.number} className="card card-pad stack" style={{ gap: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "var(--grape)" }}>{cityLabel(t, th.meetup!.city)}</span>
            <Link href={href(`/t/${th.number}`)} style={{ fontWeight: 700, color: "var(--text)", fontSize: 16 }}>
              {th.title}
            </Link>
            <span className="text-2" style={{ fontSize: 13 }}>
              {th.meetup!.when} · {th.meetup!.venue}
            </span>
            <span className="muted" style={{ fontSize: 13 }}>
              {plural(locale, th.meetup!.going, t.common.going)}
            </span>
          </li>
        ))}
      </ul>
    </Columns>
  );
}
