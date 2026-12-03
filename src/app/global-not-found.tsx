/**
 * 404 for URLs that match no route at all. With the root layout inside
 * `[lang]`, unmatched URLs skip every layout and land here, so this page brings
 * its own <html>, styles, fonts and theme script. It can't know the language,
 * so it is bilingual. (`notFound()` inside a page still uses [lang]/not-found.tsx.)
 */
import type { Metadata } from "next";
import Link from "next/link";
import { inter, mono, THEME_SCRIPT } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "找不到頁面 · Page not found｜Grapevine",
};

export default function GlobalNotFound() {
  return (
    <html lang="zh-Hant-TW" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <main id="main" className="container-narrow" style={{ padding: "64px 16px", textAlign: "center" }}>
          <h1 className="page-title">找不到這個頁面</h1>
          <p className="page-sub">網址可能打錯了，或主題已經被刪除。</p>
          <p className="row" style={{ justifyContent: "center", gap: 12, marginTop: 20 }}>
            <Link href="/" className="btn btn-primary">
              回到動態牆
            </Link>
          </p>
          <h2 lang="en" style={{ marginTop: 48, fontSize: 22 }}>
            Page not found
          </h2>
          <p lang="en" className="page-sub">
            The address may be mistyped, or the thread was removed.
          </p>
          <p lang="en" className="row" style={{ justifyContent: "center", gap: 12, marginTop: 20 }}>
            <Link href="/en" className="btn">
              Back to the feed
            </Link>
          </p>
        </main>
      </body>
    </html>
  );
}
