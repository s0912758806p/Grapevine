/**
 * Only same-site relative paths are allowed as post-login destinations, so the
 * sign-in flow can't be turned into an open redirect.
 *
 * Prefix checks on the raw string are not enough: URL parsers drop tab/CR/LF
 * before parsing, so "/\t/evil.com" would pass "doesn't start with //" and then
 * resolve to //evil.com. We reject control characters and backslashes outright,
 * then resolve the value against a placeholder origin and keep it only if it
 * stays on that origin.
 */
const PLACEHOLDER = "https://grapevine.invalid";

export function safeReturnTo(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || /[\u0000-\u001f\u007f\\]/.test(value)) return "/";
  let url: URL;
  try {
    url = new URL(value, PLACEHOLDER);
  } catch {
    return "/";
  }
  if (url.origin !== PLACEHOLDER) return "/";
  if (url.pathname.startsWith("/api/") || url.pathname === "/login") return "/";
  return url.pathname + url.search + url.hash;
}
