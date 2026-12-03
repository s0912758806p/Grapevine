"use client";

/**
 * Renders a timestamp as an absolute date on the server (deterministic,
 * cacheable) and upgrades it to relative text in the page's language
 * ("2 小時前" / "2 hours ago") in the browser.
 */
import { useSyncExternalStore } from "react";
import { formatAbsolute, formatRelative } from "@/lib/format";
import { useI18n } from "@/lib/i18n/client";

const noop = () => () => {};

export function RelativeTime({ iso, prefix = "" }: { iso: string; prefix?: string }) {
  const { locale } = useI18n();
  const absolute = formatAbsolute(iso);
  const text = useSyncExternalStore(
    noop,
    () => formatRelative(iso, Date.now(), locale),
    () => absolute,
  );
  return (
    <time dateTime={iso} title={absolute}>
      {prefix}
      {text}
    </time>
  );
}
