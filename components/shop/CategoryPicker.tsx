"use client";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import type { Category } from "@/lib/api/types";
import { toggleSlug } from "@/lib/shop/query";
import { POOL_SIZE } from "@/lib/theme/palette";
import { chip, chipOn, chipRest, slotStyle } from "./Popover";

/**
 * Phones: one button that opens a multi-select modal. With a selection, × beside it clears at once.
 * Picks stay in the modal until it closes, so the page behind it never reflows while choosing.
 */
export function CategoryPicker({
  categories,
  active,
  countFor,
  onChange,
}: {
  categories: Category[];
  active: string[];
  /** How many products a selection would show. */
  countFor: (slugs: string[]) => number;
  onChange: (slugs: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string[]>([]);
  const close = () => {
    setOpen(false);
    onChange(draft);
  };
  const names = categories.filter((c) => active.includes(c.slug)).map((c) => c.name);
  return (
    <div className="flex gap-1.5 min-[700px]:hidden land:flex land:max-w-sm lg:hidden">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setDraft(active);
          setOpen(true);
        }}
        style={slotStyle(2)}
        className={`${chip} min-w-0 flex-1 justify-between ${names.length ? chipOn : chipRest}`}
      >
        <span className="truncate py-1">{names.length ? names.join(", ") : "kategoriler"}</span>
        <span aria-hidden>{names.length || "+"}</span>
      </button>
      {names.length > 0 && (
        <button
          type="button"
          aria-label="Kategori seçimini sıfırla"
          onClick={() => onChange([])}
          style={slotStyle(1)}
          className={`${chip} w-11 shrink-0 justify-center px-0! text-lg! ${chipRest}`}
        >
          ×
        </button>
      )}
      <Modal open={open} onClose={close} title="kategoriler">
        <div className="grid grid-cols-2 gap-1.5 land:grid-cols-3">
          {categories.map((c, i) => {
            const on = draft.includes(c.slug);
            return (
              <button
                key={c.slug}
                type="button"
                aria-pressed={on}
                onClick={() => setDraft(toggleSlug(draft, c.slug))}
                style={slotStyle((i * 3 + 5) % POOL_SIZE)}
                className={`${chip} justify-between ${on ? chipOn : "border-2 border-ink bg-page text-ink"}`}
              >
                {c.name}
                <span aria-hidden className={on ? "" : "opacity-0"}>
                  ✓
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-5 flex justify-between gap-3 land:mt-3">
          <button
            type="button"
            disabled={draft.length === 0}
            onClick={() => setDraft([])}
            className="min-h-11 px-2 font-mono text-sm underline-offset-4 hover:underline disabled:opacity-40"
          >
            sıfırla
          </button>
          <button type="button" onClick={close} className={`${chip} ${chipRest} tabular-nums`}>
            {countFor(draft)} ürünü gör
          </button>
        </div>
      </Modal>
    </div>
  );
}
