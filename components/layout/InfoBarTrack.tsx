/** Endless marquee. Texts come from content/site.json. */
export function InfoBarTrack({ texts }: { texts: string[] }) {
  const half = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {Array.from({ length: 4 }, () => texts)
        .flat()
        .map((t, i) => (
          <li key={i} className="whitespace-nowrap px-6 leading-(--infobar-h)">
            {t}
            <span aria-hidden className="pl-12">
              *
            </span>
          </li>
        ))}
    </ul>
  );
  if (!texts.length) return null;
  return (
    <div className="marquee-track flex w-max animate-[marquee_60s_linear_infinite]">
      {half(false)}
      {half(true)}
    </div>
  );
}
