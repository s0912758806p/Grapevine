import type { Metadata, Viewport } from "next";
import { BottomNav } from "@/components/layout/Nav";
import { DataBanner, Footer, TopBar } from "@/components/layout/Shell";
import { SiteAnalytics } from "@/components/layout/SiteAnalytics";
import { I18nProvider } from "@/lib/i18n/client";
import { clientDictionary } from "@/lib/i18n/dict";
import { htmlLang, LOCALES } from "@/lib/i18n/locales";
import { getDictionary, getLocale } from "@/lib/i18n/server";
import { inter, mono, THEME_SCRIPT } from "../fonts";
import "../globals.css";

const SITE_URL = process.env.SITE_URL ?? "https://grapevine-six-gr925.vercel.app";

/** Site-wide defaults; each page adds its own canonical, hreflang and share fields via pageMetadata(). */
export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: dict.meta.siteTitle, template: dict.meta.titleTemplate },
    description: dict.meta.description,
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f7" },
    { media: "(prefers-color-scheme: dark)", color: "#131017" },
  ],
};

/** Both languages are prerendered; Cache Components needs at least one value per root param. */
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await getLocale();
  const dict = await getDictionary();
  return (
    <html lang={htmlLang(locale)} className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          {dict.shell.skipToContent}
        </a>
        <I18nProvider locale={locale} dict={clientDictionary(dict)}>
          <TopBar />
          <DataBanner />
          {children}
          <Footer />
          <BottomNav />
        </I18nProvider>
        {/* Page views only, cookie-free; the script exists only on Vercel. */}
        {process.env.VERCEL ? <SiteAnalytics /> : null}
      </body>
    </html>
  );
}
