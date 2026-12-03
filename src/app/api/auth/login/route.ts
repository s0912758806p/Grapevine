/**
 * GET /api/auth/login?returnTo=/t/123 — starts GitHub App sign-in.
 * Stores a random `state` (CSRF protection) and the return path in a
 * short-lived httpOnly cookie, then redirects to GitHub. Errors go to the
 * login page in the return path's language (/en/login for /en/... paths).
 */
import { NextResponse, type NextRequest } from "next/server";
import { githubApp } from "@/lib/config";
import { authorizeUrl } from "@/lib/github/oauth";
import { localeFromReturnTo, safeReturnTo } from "@/lib/github/return-to";
import { localePath } from "@/lib/i18n/locales";

const OAUTH_COOKIE = "gv_oauth";

export async function GET(request: NextRequest) {
  const requested = request.nextUrl.searchParams.get("returnTo");
  if (!githubApp()) {
    return NextResponse.redirect(new URL(localePath(localeFromReturnTo(requested), "/login?error=not-configured"), request.url));
  }
  const state = Buffer.from(crypto.getRandomValues(new Uint8Array(24))).toString("base64url");
  const returnTo = safeReturnTo(requested);
  const res = NextResponse.redirect(authorizeUrl(state));
  res.cookies.set(OAUTH_COOKIE, JSON.stringify({ state, returnTo }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: 600,
  });
  return res;
}
