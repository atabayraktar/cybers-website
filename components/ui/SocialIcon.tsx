import type { SVGProps } from "react";

type Name = "Instagram" | "TikTok" | "Mail" | "Shopier";

const p = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Own simple glyphs (not brand files). Drawn on a 32 grid, colored by currentColor. */
export function SocialIcon({ name, ...props }: { name: Name } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden {...props}>
      {name === "Instagram" && (
        <>
          <rect x="5" y="5" width="22" height="22" rx="7" {...p} />
          <circle cx="16" cy="16" r="5.2" {...p} />
          <circle cx="22.2" cy="9.8" r="1.4" fill="currentColor" />
        </>
      )}
      {name === "TikTok" && (
        <>
          <path d="M17 6v14.5a4.5 4.5 0 1 1-4.5-4.5" {...p} />
          <path d="M17 6c.4 3.4 2.6 5.4 6 5.7" {...p} />
        </>
      )}
      {name === "Mail" && (
        <>
          <rect x="4.5" y="8" width="23" height="16" rx="3" {...p} />
          <path d="M5.5 10.5L16 18l10.5-7.5" {...p} />
        </>
      )}
      {name === "Shopier" && (
        <>
          <path d="M6.5 11h19l-1.5 14.5h-16z" {...p} />
          <path d="M11 11V9.5a5 5 0 0 1 10 0V11" {...p} />
          <path d="M12.5 16.5q3.5 3.5 7 0" {...p} />
        </>
      )}
    </svg>
  );
}
