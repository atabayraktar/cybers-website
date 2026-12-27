import { useShopInfo } from "@/components/layout/ShopInfo";

/** What the discount for several pieces still needs, or that it is in. */
export function DiscountNote({ count }: { count: number }) {
  const { from, percent } = useShopInfo().discount;
  if (!percent) return null;
  const left = from - count;
  return (
    <p>
      {left > 0 ? `${left} ürün daha ekle, %${percent} indirim` : `%${percent} indirim uygulandı!`}
    </p>
  );
}
