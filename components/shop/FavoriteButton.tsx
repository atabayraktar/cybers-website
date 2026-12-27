"use client";
import { preload } from "react-dom";
import { Sticker, stickerSrc } from "@/components/stickers/Sticker";
import { useAuth } from "@/lib/store/auth";
import { useAuthUi } from "@/lib/store/authUi";
import { useFavorites } from "@/lib/store/favorites";

const HEART = "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z";

/** Heart fills with a spring scale plus a heart sticker pop. Logged out: opens the auth modal, then adds. */
export function FavoriteButton({
  id,
  name,
  className = "",
}: {
  id: string;
  name: string;
  className?: string;
}) {
  // the pop lasts under a second, so its picture has to be there already
  preload(stickerSrc("heart"), { as: "image", fetchPriority: "low" });
  const on = useFavorites((s) => s.ids.includes(id));
  const burst = useFavorites((s) => (s.burst?.id === id ? s.burst.n : 0));
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `${name} favorilerden çıkar` : `${name} favorilere ekle`}
      onClick={() =>
        useAuth.getState().user
          ? useFavorites.getState().toggle(id)
          : useAuthUi.getState().openAuth("login", () => useFavorites.getState().add(id))
      }
      className={`${/\b(absolute|fixed)\b/.test(className) ? "" : "relative"} grid size-11 place-items-center rounded-(--r) bg-page text-ink transition-colors duration-200 hover:bg-ink hover:text-page ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      >
        <path d={HEART} />
        <path d={HEART} fill="currentColor" className={`fav-fill ${on ? "fav-fill-on" : ""}`} />
      </svg>
      {burst > 0 && (
        <span key={burst} aria-hidden className="fav-burst pointer-events-none absolute z-10">
          <Sticker name="heart" size={44} angle={burst % 16} />
        </span>
      )}
    </button>
  );
}
