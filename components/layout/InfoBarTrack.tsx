"use client";
import { useMemo } from "react";
import { useAdminData } from "@/lib/store/adminSync";
import type { InfoItem } from "@/lib/store/admin";

const fromServer = (texts: string[]): InfoItem[] =>
  texts.map((text, i) => ({ id: `i${i}`, text, on: true }));

/** Endless marquee. Texts and their on/off switch come from the admin store once it is loaded. */
export function InfoBarTrack({ texts }: { texts: string[] }) {
  const server = useMemo(() => fromServer(texts), [texts]);
  const items = useAdminData(server, (s) => s.infoBar);
  const live = useMemo(() => items.filter((i) => i.on && i.text.trim()), [items]);
  const half = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {Array.from({ length: 4 }, () => live)
        .flat()
        .map((t, i) => (
          <li key={i} className="whitespace-nowrap px-6 leading-(--infobar-h)">
            {t.text}
            <span aria-hidden className="pl-12">
              *
            </span>
          </li>
        ))}
    </ul>
  );
  if (!live.length) return null;
  return (
    <div className="marquee-track flex w-max animate-[marquee_60s_linear_infinite]">
      {half(false)}
      {half(true)}
    </div>
  );
}
