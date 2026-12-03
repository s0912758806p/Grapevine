"use client";

import dynamic from "next/dynamic";
import { useI18n } from "@/lib/i18n/client";
import type { MeetupPin } from "./MeetupMap";

function MapLoading() {
  const { t } = useI18n();
  return <div className="card" style={{ minHeight: 380, background: "var(--map-land)" }} aria-label={t.interactive.mapLoading} />;
}

const MeetupMap = dynamic(() => import("./MeetupMap"), {
  ssr: false,
  loading: () => <MapLoading />,
});

export function MeetupMapLoader({ pins }: { pins: MeetupPin[] }) {
  return <MeetupMap pins={pins} />;
}
