/**
 * Vercel Web Analytics settings. Only page views are collected, with no cookies
 * and no personal data. `stripQuery` removes the query string and hash before an
 * event leaves the browser, so search terms (`/search?q=…`) and filters are
 * never recorded — only the path.
 *
 * The <Analytics /> component is rendered only on Vercel (see
 * components/layout/SiteAnalytics.tsx, used by app/[lang]/layout.tsx):
 * its script is served from /_vercel/insights/*, which doesn't exist locally or
 * in CI.
 */
import type { BeforeSendEvent } from "@vercel/analytics/next";

export function stripQuery(event: BeforeSendEvent): BeforeSendEvent {
  const url = new URL(event.url);
  url.search = "";
  url.hash = "";
  return { ...event, url: url.toString() };
}
