"use client";

/**
 * Page-level error boundary, mostly for GitHub outages or rate limits while
 * loading forum data. The top bar and footer stay usable.
 */
import Link from "next/link";
import { useEffect } from "react";
import { useI18n } from "@/lib/i18n/client";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const { t, href } = useI18n();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-narrow page">
      <main id="main" className="card empty" style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
        <strong>{t.error.title}</strong>
        <span style={{ fontSize: 14 }}>{t.error.body}</span>
        <div className="row" style={{ justifyContent: "center" }}>
          <button type="button" className="btn btn-primary" onClick={() => retry()}>
            {t.error.retry}
          </button>
          <Link href={href("/")} className="btn">
            {t.common.backToFeed}
          </Link>
        </div>
      </main>
    </div>
  );
}
