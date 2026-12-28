"use client";
import { useCallback } from "react";
import { SORTS, type ShopQuery, type SortKey } from "@/lib/shop/query";
import { useAuth } from "@/lib/store/auth";
import { useAuthUi } from "@/lib/store/authUi";
import { chip, chipOn, chipRest, Popover, slotStyle } from "./Popover";
import { PriceRange } from "./PriceRange";

const SORT_LABEL: Record<SortKey, string> = {
  yeni: "yeni önce",
  eski: "eski önce",
  "fiyat-artan": "fiyat artan",
  "fiyat-azalan": "fiyat azalan",
};
const STOCK: { value?: ShopQuery["stok"]; label: string }[] = [
  { label: "tümü" },
  { value: "stokta", label: "stokta" },
  { value: "tukendi", label: "tükendi" },
];

type Props = {
  query: ShopQuery;
  onChange: (patch: Record<string, string | undefined>) => void;
  /** Price bounds of the catalogue, rounded to the slider step. */
  bounds: [number, number];
  count: number;
};

const option =
  "flex min-h-10 w-full items-center justify-between gap-6 px-3 text-left font-mono text-sm transition-colors duration-200";

export function FilterBar({ query, onChange, bounds, count }: Props) {
  const filters =
    (query.stok ? 1 : 0) + (query.min !== undefined || query.max !== undefined ? 1 : 0);
  // focus the selected sort option when the list opens, so arrow keys start from it
  const focusSelected = useCallback(
    (panel: HTMLDivElement) =>
      requestAnimationFrame(() =>
        panel.querySelector<HTMLElement>('[aria-selected="true"]')?.focus(),
      ),
    [],
  );

  return (
    // one row: on phones the three triggers (direct children only, not panel buttons) get compact
    <div className="flex items-center gap-1.5 sm:gap-2 max-sm:[&>button]:gap-1.5 max-sm:[&>button]:px-2.5 max-sm:[&>button]:text-xs max-sm:[&>div>button]:gap-1.5 max-sm:[&>div>button]:px-2.5 max-sm:[&>div>button]:text-xs">
      <button
        type="button"
        aria-pressed={query.favoriler}
        onClick={() => {
          if (query.favoriler) return onChange({ favoriler: undefined });
          if (useAuth.getState().user) return onChange({ favoriler: "1" });
          useAuthUi.getState().openAuth("login", () => onChange({ favoriler: "1" }));
        }}
        style={slotStyle(7)}
        className={`${chip} ${query.favoriler ? chipOn : chipRest}`}
      >
        <svg viewBox="0 0 24 24" aria-hidden className="size-4">
          <path
            d="M12 20.5 4.2 12.9a4.9 4.9 0 0 1 6.9-6.9l.9.9.9-.9a4.9 4.9 0 0 1 6.9 6.9Z"
            fill={query.favoriler ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
        <span className="max-sm:sr-only">favorilerim</span>
      </button>

      <Popover
        style={slotStyle(10)}
        active={filters > 0}
        label={
          <>
            filtre
            {filters > 0 && (
              <span className="grid size-5 place-items-center bg-ink text-xs text-white">
                {filters}
              </span>
            )}
          </>
        }
      >
        {(close) => (
          <div className="flex w-[min(20rem,calc(100vw-2rem))] flex-col gap-5 p-4">
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 font-mono text-xs opacity-60">stok</legend>
              <div className="grid grid-cols-3 gap-1.5">
                {STOCK.map((s) => {
                  const on = query.stok === s.value;
                  return (
                    <button
                      key={s.label}
                      type="button"
                      aria-pressed={on}
                      onClick={() => onChange({ stok: s.value })}
                      style={slotStyle(5)}
                      className={`${chip} min-h-10 justify-center px-2 ${on ? chipOn : chipRest}`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <fieldset className="flex flex-col">
              <legend className="mb-2 font-mono text-xs opacity-60">fiyat</legend>
              <PriceRange
                lo={bounds[0]}
                hi={bounds[1]}
                min={query.min}
                max={query.max}
                onCommit={(min, max) => onChange({ min: min?.toString(), max: max?.toString() })}
              />
            </fieldset>
            <div className="flex items-center justify-between gap-3 border-t-2 border-ink/10 pt-4">
              <button
                type="button"
                disabled={filters === 0}
                onClick={() => onChange({ stok: undefined, min: undefined, max: undefined })}
                className="min-h-10 px-2 font-mono text-sm transition-colors duration-200 hover:bg-c2 hover:text-c2-on disabled:pointer-events-none disabled:opacity-40"
              >
                sıfırla
              </button>
              <button type="button" onClick={close} className={`${chip} min-h-10 ${chipOn}`}>
                {count} ürünü gör
              </button>
            </div>
          </div>
        )}
      </Popover>

      <Popover
        style={slotStyle(13)}
        align="right"
        label={SORT_LABEL[query.sirala]}
        onOpen={focusSelected}
      >
        {(close) => (
          <div
            role="listbox"
            aria-label="Sırala"
            className="flex w-52 flex-col gap-0.5 p-1.5"
            onKeyDown={(e) => {
              if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
              e.preventDefault();
              const items = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="option"]')];
              const i = items.indexOf(document.activeElement as HTMLElement);
              items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
            }}
          >
            {SORTS.map((s) => {
              const on = query.sirala === s;
              return (
                <button
                  key={s}
                  type="button"
                  role="option"
                  aria-selected={on}
                  onClick={() => {
                    onChange({ sirala: s === "yeni" ? undefined : s });
                    close();
                  }}
                  className={`${option} ${on ? "bg-ink text-page" : "hover:bg-c2 hover:text-c2-on focus-visible:bg-c2 focus-visible:text-c2-on"}`}
                >
                  {SORT_LABEL[s]}
                  {on && (
                    <svg viewBox="0 0 12 12" aria-hidden className="size-3">
                      <path
                        d="m2 6.5 2.5 2.5L10 3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </Popover>
    </div>
  );
}
