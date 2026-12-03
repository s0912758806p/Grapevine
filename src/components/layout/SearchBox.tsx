"use client";

/**
 * Header search field. Submits a plain GET form to /search or /en/search (works without JS);
 * ⌘K / Ctrl+K focuses it from anywhere.
 */
import { useEffect, useRef } from "react";
import { Icon } from "@/components/Icon";
import { useI18n } from "@/lib/i18n/client";

export function SearchBox() {
  const ref = useRef<HTMLInputElement>(null);
  const { t, href } = useI18n();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ref.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <form action={href("/search")} role="search" className="searchbox">
      <Icon name="search" />
      <label htmlFor="site-search" className="sr-only">
        {t.search.label}
      </label>
      <input ref={ref} id="site-search" name="q" type="search" placeholder={t.search.placeholder} autoComplete="off" />
      <kbd aria-hidden="true">⌘K</kbd>
    </form>
  );
}
