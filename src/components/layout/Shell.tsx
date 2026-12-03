/**
 * App shell pieces rendered by app/[lang]/layout.tsx: top bar (with the signed-in
 * member, streamed behind <Suspense> because it reads the session cookie),
 * data-source banner and footer. Path-aware navigation lives in Nav.tsx.
 * Text comes from the dictionary and internal links carry the locale prefix.
 */
import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/actions";
import { Icon, Logo } from "@/components/Icon";
import { Avatar } from "@/components/forum/bits";
import { crossSiteUrl, siteLinks } from "@/lib/config";
import { dataSource, forumRepoUrl } from "@/lib/forum";
import type { Dictionary } from "@/lib/i18n/dict";
import { localePath, type Locale } from "@/lib/i18n/locales";
import { getDictionary, getLocale } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n/format";
import { getViewer } from "@/lib/session";
import { LanguageSwitch } from "./LanguageSwitch";
import styles from "./layout.module.css";
import { SearchBox } from "./SearchBox";
import { ThemeToggle } from "./ThemeToggle";

function SignInLink({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <Link href={localePath(locale, "/login")} className={`btn ${styles.hideMobile}`}>
      <Icon name="github" />
      {dict.shell.signIn}
    </Link>
  );
}

async function UserMenu({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const viewer = await getViewer();
  if (!viewer) return <SignInLink locale={locale} dict={dict} />;
  return (
    <details className={styles.userMenu}>
      <summary aria-label={fmt(dict.shell.userMenu, { name: viewer.name })}>
        <Avatar member={viewer} size={34} />
      </summary>
      <div className={`card ${styles.menuPanel}`}>
        <div className="muted" style={{ fontSize: 13, padding: "4px 10px 8px" }}>
          {dict.shell.signedInBefore} <strong style={{ color: "var(--text)" }}>@{viewer.login}</strong> {dict.shell.signedInAfter}
        </div>
        <Link href={localePath(locale, `/u/${viewer.login}`)} className={styles.menuItem}>
          <Icon name="user" />
          {dict.shell.myProfile}
        </Link>
        <Link href={localePath(locale, "/bookmarks")} className={styles.menuItem}>
          <Icon name="bookmark" />
          {dict.shell.myBookmarks}
        </Link>
        <form action={signOut}>
          <input type="hidden" name="lang" value={locale} />
          <button type="submit" className={styles.menuItem}>
            <Icon name="back" />
            {dict.shell.signOut}
          </button>
        </form>
      </div>
    </details>
  );
}

export async function TopBar() {
  const locale = await getLocale();
  const dict = await getDictionary();
  return (
    <header className={styles.header}>
      <div className={`container ${styles.headerInner}`}>
        <Link href={localePath(locale, "/")} className={styles.brand} aria-label={dict.shell.home}>
          <Logo />
          <span>Grapevine</span>
        </Link>
        <div className={styles.search}>
          <SearchBox />
        </div>
        <div className={styles.actions}>
          <Link href={localePath(locale, "/search")} className="icon-btn mobile-only" aria-label={dict.shell.search}>
            <Icon name="search" />
          </Link>
          <LanguageSwitch />
          <ThemeToggle />
          <Link href={localePath(locale, "/new")} className={`btn btn-primary ${styles.hideMobile}`}>
            <Icon name="plus" />
            {dict.shell.newThread}
          </Link>
          <Suspense fallback={<SignInLink locale={locale} dict={dict} />}>
            <UserMenu locale={locale} dict={dict} />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

export async function DataBanner() {
  if (dataSource() !== "fixtures") return null;
  const [dict, locale] = await Promise.all([getDictionary(), getLocale()]);
  const { mainUrl } = siteLinks();
  return (
    <div className={styles.banner} role="note">
      <div className={`container ${styles.bannerInner}`}>
        <Icon name="info" className="ico-sm" />
        {mainUrl ? (
          <span>
            {dict.shell.demoBanner}
            <a href={crossSiteUrl(mainUrl, locale)}>{dict.shell.goToMain}</a>
          </span>
        ) : (
          <span>{dict.shell.sampleBanner}</span>
        )}
      </div>
    </div>
  );
}

export async function Footer() {
  const locale = await getLocale();
  const dict = await getDictionary();
  const repo = forumRepoUrl();
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.footerInner}`}>
        <span>{dict.shell.footerTagline}</span>
        <nav aria-label={dict.shell.footerLinks} className="row">
          <Link href={localePath(locale, "/c/announcements")}>{dict.shell.rules}</Link>
          <Link href={localePath(locale, "/stats")}>{dict.shell.stats}</Link>
          {repo && <a href={`${repo}/discussions`}>{dict.shell.onGitHub}</a>}
          <a href="https://github.com/s0912758806p/Grapevine">{dict.shell.source}</a>
        </nav>
      </div>
    </footer>
  );
}
