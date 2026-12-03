import Link from "next/link";
import { Columns } from "@/components/layout/Columns";
import { getI18n } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t, href } = await getI18n();
  return (
    <Columns nav={false}>
      <div className="card empty">
        <strong>{t.notFound.title}</strong>
        <span style={{ fontSize: 14 }}>
          {t.notFound.body}<Link href={href("/")}>{t.common.backToFeed}</Link>
        </span>
      </div>
    </Columns>
  );
}
