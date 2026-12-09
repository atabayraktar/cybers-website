import type { ShopQuery } from "@/lib/shop/query";
import { useAuth } from "@/lib/store/auth";
import { useAuthUi } from "@/lib/store/authUi";

const field = "min-h-11 rounded-(--r) border-2 border-ink bg-page px-3 font-mono text-sm";

type Props = { query: ShopQuery; onChange: (key: string, value?: string) => void };

export function FilterBar({ query, onChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        aria-pressed={query.favoriler}
        onClick={() => {
          if (query.favoriler) return onChange("favoriler", undefined);
          if (useAuth.getState().user) return onChange("favoriler", "1");
          useAuthUi.getState().openAuth("login", () => onChange("favoriler", "1"));
        }}
        className={`${field} font-bold transition-colors duration-200 ${query.favoriler ? "bg-c7" : "hover:bg-c7"}`}
      >
        Favorilerim
      </button>
      <label className="sr-only" htmlFor="f-stok">
        Stok
      </label>
      <select
        id="f-stok"
        className={field}
        value={query.stok ?? ""}
        onChange={(e) => onChange("stok", e.target.value || undefined)}
      >
        <option value="">Tüm stok</option>
        <option value="stokta">Stokta</option>
        <option value="tukendi">Tükendi</option>
      </select>
      <label className="sr-only" htmlFor="f-min">
        En düşük fiyat
      </label>
      <input
        id="f-min"
        type="number"
        min={0}
        inputMode="numeric"
        placeholder="min TL"
        className={`${field} w-28`}
        value={query.min ?? ""}
        onChange={(e) => onChange("min", e.target.value || undefined)}
      />
      <label className="sr-only" htmlFor="f-max">
        En yüksek fiyat
      </label>
      <input
        id="f-max"
        type="number"
        min={0}
        inputMode="numeric"
        placeholder="max TL"
        className={`${field} w-28`}
        value={query.max ?? ""}
        onChange={(e) => onChange("max", e.target.value || undefined)}
      />
      <label className="sr-only" htmlFor="f-sort">
        Sırala
      </label>
      <select
        id="f-sort"
        className={field}
        value={query.sirala}
        onChange={(e) => onChange("sirala", e.target.value)}
      >
        <option value="yeni">Yeni önce</option>
        <option value="eski">Eski önce</option>
        <option value="fiyat-artan">Fiyat artan</option>
        <option value="fiyat-azalan">Fiyat azalan</option>
      </select>
    </div>
  );
}
