"use client";
import { useRef } from "react";
import { flyToCart } from "@/components/cart/FlyImage";
import { Button } from "@/components/ui/Button";
import type { Product } from "@/lib/api/types";
import { useCart } from "@/lib/store/cart";
import { useCartUi } from "@/lib/store/cartUi";
import { useHydrated } from "@/lib/store/catalog";

export function AddToCart({ product }: { product: Product }) {
  useHydrated();
  const inCart = useCart((s) => s.ids.includes(product.id));
  const add = useCart((s) => s.add);
  const show = useCartUi((s) => s.show);
  const box = useRef<HTMLDivElement>(null);

  if (product.stock === 0) return <Button label="tükendi" disabled className="w-full" />;
  if (inCart)
    return <Button label="sepette ✓" href="/sepet" variant="soft" pastel={0} className="w-full" />;
  return (
    <div ref={box} className="w-full">
      <Button
        label="sepete ekle"
        className="w-full"
        onClick={() => {
          if (box.current) flyToCart(product.images[0].src, box.current.getBoundingClientRect());
          add(product.id);
          show();
        }}
      />
    </div>
  );
}
