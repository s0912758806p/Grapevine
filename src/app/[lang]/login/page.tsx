import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/actions";
import { Icon } from "@/components/Icon";
import { Avatar } from "@/components/forum/bits";
import { Columns } from "@/components/layout/Columns";
import { crossSiteUrl, githubApp, missingSignInEnv, siteLinks } from "@/lib/config";
import { loginReturnTo } from "@/lib/github/return-to";
import { rich } from "@/lib/i18n/rich";
import { pageMetadata } from "@/lib/i18n/metadata";
import { getI18n } from "@/lib/i18n/server";
import { getViewer } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getI18n();
  return pageMetadata({ locale, dict: t, path: "/login", title: t.meta.loginTitle, noindex: true });
}

/**
 * Sign-in page. Starts the GitHub App flow (/api/auth/login), shows errors from
 * the callback, and lets a signed-in member see who they are or sign out.
 */
async function LoginPanel({ searchParams }: { searchParams: PageProps<"/[lang]/login">["searchParams"] }) {
  const [sp, viewer, { locale, t, href }] = await Promise.all([searchParams, getViewer(), getI18n()]);
  const errors: Record<string, string> = t.login.errors;
  const error = typeof sp.error === "string" && Object.hasOwn(errors, sp.error) ? errors[sp.error] : undefined;
  const returnTo = loginReturnTo(locale, typeof sp.returnTo === "string" ? sp.returnTo : undefined);
  const configured = githubApp() !== null;
  const links = siteLinks();

  if (viewer) {
    return (
      <>
        <div className="row">
          <Avatar member={viewer} size={48} />
          <div>
            <strong>{viewer.name}</strong>
            <div className="muted">@{viewer.login}</div>
          </div>
        </div>
        <div className="row">
          <Link className="btn btn-primary" href={href(`/u/${viewer.login}`)}>
            {t.login.myProfile}
          </Link>
          <form action={signOut}>
            <input type="hidden" name="lang" value={locale} />
            <button type="submit" className="btn">
              {t.login.signOut}
            </button>
          </form>
        </div>
      </>
    );
  }

  return (
    <>
      {error && (
        <p className="notice tone-amber" style={{ margin: 0 }} role="alert">
          <Icon name="info" className="ico-sm" />
          <span>{error}</span>
        </p>
      )}
      {configured ? (
        <>
          <a className="btn btn-primary" href={`/api/auth/login?returnTo=${encodeURIComponent(returnTo)}`}>
            <Icon name="github" />
            {t.login.continue}
          </a>
          {links.demoUrl && (
            <p className="text-2" style={{ margin: 0, fontSize: 14 }}>
              {rich(t.login.tryDemo, { link: <a href={crossSiteUrl(links.demoUrl, locale)}>{t.login.demo}</a> })}
            </p>
          )}
        </>
      ) : links.mainUrl ? (
        <p className="notice tone-amber" style={{ margin: 0 }}>
          <Icon name="info" className="ico-sm" />
          <span>
            {rich(t.login.demoNote, { link: <a href={crossSiteUrl(links.mainUrl, locale)}>{t.login.main}</a> })}
          </span>
        </p>
      ) : (
        <>
          <p className="notice tone-amber" style={{ margin: 0 }}>
            <Icon name="info" className="ico-sm" />
            <span>
              {t.login.notConfigured}
              {process.env.NODE_ENV !== "production" && (
                <>
                  {" "}
                  {rich(t.login.missingEnv, { file: <code>.env.local</code>, vars: missingSignInEnv().join(t.common.listSep) })}
                </>
              )}
            </span>
          </p>
          <button type="button" className="btn btn-primary" disabled>
            <Icon name="github" />
            {t.login.continue}
          </button>
        </>
      )}
      <p className="muted" style={{ margin: 0, fontSize: 13 }}>
        {t.login.scope}
      </p>
    </>
  );
}

export default async function LoginPage(props: PageProps<"/[lang]/login">) {
  const { t, href } = await getI18n();
  return (
    <Columns nav={false}>
      <section className="card card-pad stack" style={{ maxWidth: 520, gap: 14, padding: 28 }}>
        <h1 className="page-title">{t.login.title}</h1>
        <p className="text-2" style={{ margin: 0 }}>
          {t.login.subtitle}
        </p>
        <Suspense fallback={null}>
          <LoginPanel searchParams={props.searchParams} />
        </Suspense>
        <Link href={href("/")}>{t.login.browseFirst}</Link>
      </section>
    </Columns>
  );
}
