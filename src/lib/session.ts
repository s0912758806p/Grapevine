import "server-only";

/**
 * Member session: an encrypted (JWE, A256GCM) httpOnly cookie holding the
 * member's public profile and their GitHub App user-to-server tokens.
 *
 * - `getViewer()` returns only display fields and never refreshes tokens, so it
 *   is safe to call while rendering (inside a <Suspense> boundary).
 * - `getWriteSession()` is for Server Actions / Route Handlers: it refreshes an
 *   expiring access token and rewrites the cookie.
 * - `endSession()` (sign-out) clears the cookie and revokes the access token at
 *   GitHub, so a copied cookie stops working as well.
 */
import { EncryptJWT, jwtDecrypt } from "jose";
import { cookies } from "next/headers";
import { githubApp } from "./config";
import { refreshAccessToken, revokeAccessToken, type TokenSet } from "./github/oauth";

const isProduction = process.env.NODE_ENV === "production";

/**
 * `__Host-` makes the browser accept the cookie only when it is Secure, has
 * Path=/ and no Domain, so a subdomain can't set or overwrite it. Local dev runs
 * on plain http, where Secure cookies may be refused, so it keeps the old name.
 */
export const SESSION_COOKIE = isProduction ? "__Host-gv_session" : "gv_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // refresh tokens last ~6 months; re-login monthly

export interface Viewer {
  login: string;
  name: string;
  avatarUrl: string;
}

interface SessionPayload extends Viewer, TokenSet {}

async function key(): Promise<Uint8Array | null> {
  const app = githubApp();
  if (!app) return null;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(app.sessionSecret));
  return new Uint8Array(digest);
}

export async function sealSession(payload: SessionPayload): Promise<string> {
  const k = await key();
  if (!k) throw new Error("GitHub sign-in is not configured");
  return new EncryptJWT({ ...payload })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .encrypt(k);
}

async function unseal(value: string): Promise<SessionPayload | null> {
  const k = await key();
  if (!k) return null;
  try {
    const { payload } = await jwtDecrypt(value, k);
    if (typeof payload.login !== "string" || typeof payload.accessToken !== "string") return null;
    return payload as unknown as SessionPayload;
  } catch {
    return null; // tampered, expired, or encrypted with an old secret
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax" as const,
  path: "/",
  maxAge: MAX_AGE_SECONDS,
};

/**
 * Expires the session cookie. A plain `delete()` omits Secure, and browsers
 * ignore a `__Host-` Set-Cookie without Secure, so reuse the full options.
 */
function clearSession(store: Awaited<ReturnType<typeof cookies>>): void {
  store.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
}

export async function getViewer(): Promise<Viewer | null> {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const session = await unseal(raw);
  if (!session) return null;
  return { login: session.login, name: session.name, avatarUrl: session.avatarUrl };
}

/** Sign-out: deletes the cookie and revokes the access token at GitHub (best effort). */
export async function endSession(): Promise<void> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  clearSession(store);
  const session = raw ? await unseal(raw) : null;
  if (session) await revokeAccessToken(session.accessToken);
}

export type WriteSession = { viewer: Viewer; accessToken: string } | { error: "signed-out" | "expired" };

/** Returns a usable access token, refreshing it (and the cookie) when it is about to expire. */
export async function getWriteSession(): Promise<WriteSession> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  const session = raw ? await unseal(raw) : null;
  if (!session) return { error: "signed-out" };

  const viewer = { login: session.login, name: session.name, avatarUrl: session.avatarUrl };
  const now = Date.now();
  if (session.accessTokenExpiresAt - now > 5 * 60_000) return { viewer, accessToken: session.accessToken };

  if (!session.refreshToken || session.refreshTokenExpiresAt <= now) {
    clearSession(store);
    return { error: "expired" };
  }
  try {
    const tokens = await refreshAccessToken(session.refreshToken);
    store.set(SESSION_COOKIE, await sealSession({ ...viewer, ...tokens }), sessionCookieOptions);
    return { viewer, accessToken: tokens.accessToken };
  } catch {
    clearSession(store);
    return { error: "expired" };
  }
}
