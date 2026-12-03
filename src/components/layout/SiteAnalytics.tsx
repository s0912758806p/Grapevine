"use client";

/**
 * Vercel Web Analytics with query strings stripped (see lib/analytics.ts).
 * A client component because `beforeSend` is a function, which a server
 * component can't pass across the boundary. Rendered only on Vercel.
 */
import { Analytics } from "@vercel/analytics/next";
import { stripQuery } from "@/lib/analytics";

export function SiteAnalytics() {
  return <Analytics beforeSend={stripQuery} />;
}
