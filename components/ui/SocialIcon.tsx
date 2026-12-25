import { useId, type SVGProps } from "react";
import { GMAIL, INSTAGRAM, SHOPIER_S, TIKTOK } from "./brandPaths";

export type SocialName = "Instagram" | "TikTok" | "Mail" | "Shopier";

/** Shopier's tile with the S cut out, so the mono version still reads as the real mark. */
const SHOPIER_TILE = "M5 0h14a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H5a5 5 0 0 1-5-5V5a5 5 0 0 1 5-5z";

/**
 * Real brand marks on a 24 grid.
 * `mono`: one flat shape in currentColor (footer). Default: the brand's own colours (contact stickers).
 */
export function SocialIcon({
  name,
  mono = false,
  ...props
}: { name: SocialName; mono?: boolean } & SVGProps<SVGSVGElement>) {
  const id = useId();
  return (
    <svg viewBox="0 0 24 24" aria-hidden {...props}>
      {mono ? (
        name === "Shopier" ? (
          <path fill="currentColor" fillRule="evenodd" d={`${SHOPIER_TILE}${SHOPIER_S}`} />
        ) : (
          <path
            fill="currentColor"
            d={{ Instagram: INSTAGRAM, TikTok: TIKTOK, Mail: GMAIL }[name]}
          />
        )
      ) : (
        <>
          {name === "Instagram" && (
            <>
              <defs>
                <radialGradient id={id} cx="0.3" cy="1.07" r="1.3">
                  <stop offset="0" stopColor="#fdf497" />
                  <stop offset="0.1" stopColor="#fdf497" />
                  <stop offset="0.5" stopColor="#fd5949" />
                  <stop offset="0.68" stopColor="#d6249f" />
                  <stop offset="1" stopColor="#285aeb" />
                </radialGradient>
              </defs>
              <path fill={`url(#${id})`} d={INSTAGRAM} />
            </>
          )}
          {name === "TikTok" && (
            // the colour ghosts are offset, so shrink the mark a little or the viewBox cuts its foot
            <g transform="translate(0.84 0.84) scale(0.93)">
              <path fill="#25f4ee" d={TIKTOK} transform="translate(-0.7 -0.5)" />
              <path fill="#fe2c55" d={TIKTOK} transform="translate(0.7 0.5)" />
              <path fill="#000" d={TIKTOK} />
            </g>
          )}
          {name === "Mail" && (
            <>
              <path fill="#fff" d="M2 6.5 12 13l10-6.5V21H2z" />
              <path fill="#ea4335" d={GMAIL} />
            </>
          )}
          {name === "Shopier" && (
            <>
              <path fill="#6700ff" d={SHOPIER_TILE} />
              <path fill="#fff" d={SHOPIER_S} />
            </>
          )}
        </>
      )}
    </svg>
  );
}
