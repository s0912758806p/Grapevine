"use client";

/**
 * Links to the same page in the other language ("EN" on Chinese pages, "中文"
 * on English ones). A plain link: no cookie, no JS needed. The query string is
 * not carried over (reading it would need useSearchParams and a Suspense
 * boundary in the header).
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n/client";
import { htmlLang, localePath, otherLocale, stripLocale } from "@/lib/i18n/locales";
import styles from "./layout.module.css";

export function LanguageSwitch() {
  const pathname = usePathname();
  const { locale, t } = useI18n();
  const target = otherLocale(locale);
  const href = localePath(target, stripLocale(pathname).path);
  return (
    <Link href={href} hrefLang={htmlLang(target)} lang={htmlLang(target)} title={t.lang.switchLabel} className={`icon-btn ${styles.langSwitch}`}>
      {target === "en" ? t.lang.switchToEn : t.lang.switchToZh}
    </Link>
  );
}
