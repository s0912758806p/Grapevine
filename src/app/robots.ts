import type { MetadataRoute } from "next";
import { dataSource } from "@/lib/forum";

const SITE_URL = process.env.SITE_URL ?? "https://grapevine-six-gr925.vercel.app";

/**
 * Production: crawl everything except private or utility pages, in both
 * languages (/new and /en/new, …).
 * Sample-data deployments (the demo site, previews, local): crawl nothing, so
 * made-up content never shows up in search results.
 */
const PRIVATE = ["/new", "/search", "/bookmarks", "/login"];

export default function robots(): MetadataRoute.Robots {
  if (dataSource() === "fixtures") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: [...PRIVATE, ...PRIVATE.map((p) => `/en${p}`), "/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
