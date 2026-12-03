import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Static Content-Security-Policy (no nonces, so pages stay prerenderable with
 * Cache Components). Scripts and styles are limited to this site; inline script
 * is still allowed for Next.js bootstrapping and the no-flash theme script, and
 * markdown is sanitized separately. Images may come from any HTTPS host because
 * posts embed images hosted anywhere (avatars, GitHub attachments, map tiles).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self'",
  // Vercel Web Analytics loads /_vercel/insights/script.js and posts to /_vercel/insights/*: same origin, covered by 'self'.
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  // v1 (Vite SPA) URLs → their v2 forum equivalents, so old links and search results keep working.
  async redirects() {
    return [
      { source: "/essays", has: [{ type: "query", key: "tab", value: "author-issues" }], destination: "/c/columns", permanent: true },
      { source: "/essays", destination: "/c/weekly", permanent: true },
      { source: "/github-issues", destination: "/c/weekly", permanent: true },
      { source: "/created-issues", destination: "/c/columns", permanent: true },
      { source: "/ruanyf-weekly/:number", destination: "/c/weekly", permanent: true },
      { source: "/issue/:number", destination: "/c/columns", permanent: true },
      { source: "/f2e-issue/:number", destination: "/c/jobs", permanent: true },
      { source: "/jobs", destination: "/c/jobs", permanent: true },
      { source: "/community", destination: "/c/rumors", permanent: true },
      { source: "/location", destination: "/meetups", permanent: true },
      { source: "/analytics", destination: "/stats", permanent: true },
      { source: "/new-issue", destination: "/new", permanent: true },
      { source: "/profile", destination: "/login", permanent: false },
      { source: "/settings", destination: "/", permanent: false },
      { source: "/home", destination: "/", permanent: true },
      { source: "/comments", destination: "/", permanent: true },
      { source: "/issue-submitted", destination: "/", permanent: true },
      { source: "/manage-repositories", destination: "/", permanent: true },
      { source: "/repository-issue/:repo/:number", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
