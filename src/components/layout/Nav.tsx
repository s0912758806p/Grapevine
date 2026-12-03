"use client";

/**
 * Path-aware navigation: the desktop side nav (boards list) and the mobile
 * bottom tab bar. Both highlight the current section via aria-current.
 * Paths are compared without the locale prefix: while prerendering, Chinese
 * pages see the rewritten `/zh-TW/...` path, in the browser they see `/...`.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/Icon";
import { BOARDS } from "@/lib/boards";
import { useI18n } from "@/lib/i18n/client";
import { stripLocale } from "@/lib/i18n/locales";
import type { ClientDictionary } from "@/lib/i18n/dict";
import styles from "./layout.module.css";

const TONE_DOT: Record<string, string> = {
  grape: "var(--grape)",
  neutral: "var(--muted)",
  sky: "var(--sky)",
  vine: "var(--vine)",
  amber: "var(--amber)",
  teal: "var(--teal)",
  rose: "var(--rose)",
};

/** `href` is an unprefixed site path; `pathname` may carry a locale prefix. */
function isActive(pathname: string, href: string) {
  const path = stripLocale(pathname).path;
  return href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
}

type NavKey = keyof ClientDictionary["nav"];

const PRIMARY: { href: string; label: NavKey; icon: IconName }[] = [
  { href: "/", label: "feed", icon: "home" },
  { href: "/bookmarks", label: "bookmarks", icon: "bookmark" },
  { href: "/meetups", label: "meetups", icon: "mapPin" },
  { href: "/stats", label: "stats", icon: "chart" },
];

export function SideNav() {
  const pathname = usePathname();
  const { t, href: to } = useI18n();
  return (
    <nav aria-label={t.nav.mainMenu} className={styles.nav}>
      {PRIMARY.map((item) => (
        <Link
          key={item.href}
          href={to(item.href)}
          className={styles.navLink}
          aria-current={isActive(pathname, item.href) ? "page" : undefined}
        >
          <Icon name={item.icon} />
          {t.nav[item.label]}
        </Link>
      ))}
      <p className="sec-label" style={{ margin: "20px 12px 6px" }}>
        {t.nav.boards}
      </p>
      {BOARDS.map((b) => {
        const href = `/c/${b.slug}`;
        return (
          <Link key={b.slug} href={to(href)} className={styles.navLink} aria-current={isActive(pathname, href) ? "page" : undefined}>
            <span className="dot" style={{ background: TONE_DOT[b.tone] }} />
            {t.boardNames[b.slug as keyof ClientDictionary["boardNames"]]}
          </Link>
        );
      })}
    </nav>
  );
}

const TABS: { href: string; label: NavKey; icon: IconName }[] = [
  { href: "/", label: "tabHome", icon: "home" },
  { href: "/boards", label: "tabBoards", icon: "grid" },
];
const TABS_RIGHT: { href: string; label: NavKey; icon: IconName }[] = [
  { href: "/bookmarks", label: "tabBookmarks", icon: "bookmark" },
  { href: "/login", label: "tabMe", icon: "user" },
];

export function BottomNav() {
  const pathname = usePathname();
  const { t, href: to } = useI18n();
  const tab = (item: (typeof TABS)[number]) => (
    <Link key={item.href} href={to(item.href)} className={styles.tabBtn} aria-current={isActive(pathname, item.href) ? "page" : undefined}>
      <Icon name={item.icon} size={22} />
      {t.nav[item.label]}
    </Link>
  );
  return (
    <nav aria-label={t.nav.mainTabs} className={styles.bottomNav}>
      {TABS.map(tab)}
      <Link href={to("/new")} className={styles.fab} aria-label={t.nav.newThread}>
        <Icon name="plus" size={26} />
      </Link>
      {TABS_RIGHT.map(tab)}
    </nav>
  );
}
