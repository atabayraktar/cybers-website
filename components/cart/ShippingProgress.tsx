import { useShopInfo } from "@/components/layout/ShopInfo";
import { formatTL, freeShippingRemaining } from "@/lib/cart/calc";

export function ShippingProgress({ subtotal }: { subtotal: number }) {
  const { shipping } = useShopInfo();
  const left = freeShippingRemaining(subtotal, shipping);
  const pct = Math.min(100, (subtotal / (shipping.freeFrom || 1)) * 100);
  return (
    <div className="font-mono text-sm">
      <p>{left === 0 ? "kargo bedava!" : `${formatTL(left)} daha ekle, kargo bedava`}</p>
      <div
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Ücretsiz kargo ilerlemesi"
        className="mt-2 h-3 overflow-hidden rounded-(--r) border-2 border-ink"
      >
        <div
          className="h-full bg-c0 transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
