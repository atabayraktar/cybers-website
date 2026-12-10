"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, ViewTransition } from "react";
import { productSlot } from "@/lib/theme/slots";
import { formatTL, subtotal } from "@/lib/cart/calc";
import { useCart } from "@/lib/store/cart";
import { useCartUi } from "@/lib/store/cartUi";
import { useCartProducts } from "@/lib/store/catalog";

const btn =
  "inline-flex min-h-11 flex-1 items-center justify-center rounded-(--r) border-2 border-ink px-3 font-mono text-sm transition-colors duration-200";

export function CartDropdown() {
  const { open, nonce, hide } = useCartUi();
  const items = useCartProducts();
  const remove = useCart((s) => s.remove);
  const pathname = usePathname();
  const [paused, setPaused] = useState(false);
  /* Pages that already show this product (home, shop, cart, checkout) own the name; the dropdown only
     takes it elsewhere. Cart and checkout matter: on "Sepete git" the dropdown is still open in the
     commit that mounts /sepet, and two equal names would cancel the morph. */
  const own = pathname === "/" || /^\/(shop|sepet|odeme)(\/|$)/.test(pathname);
  const sub = subtotal(items.map((p) => p.price));

  useEffect(() => {
    if (!open || paused) return;
    const t = setTimeout(hide, 4000);
    return () => clearTimeout(t);
  }, [open, paused, nonce, hide]);
  useEffect(() => hide(), [pathname, hide]);

  return (
    <div
      inert={!open}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`absolute right-0 top-full mt-2 w-[min(22rem,calc(100vw-2rem))] origin-top-right rounded-(--r) border-2 border-ink bg-page p-4 text-ink transition-[opacity,transform,visibility] duration-200 ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"}`}
    >
      {items.length === 0 ? (
        <p className="py-4 text-center font-mono text-sm">sepetin boş.</p>
      ) : (
        <ul className="flex max-h-72 flex-col gap-3 overflow-y-auto">
          {items.map((p) => (
            <li key={p.id} className="flex items-center gap-3 font-mono text-sm">
              <ViewTransition
                name={open && !own ? `product-${p.id}` : `cartdd-${p.id}`}
                share="morph"
                default="none"
              >
                <div
                  style={{ background: `var(--c-${productSlot(p.id)})` }}
                  className="relative size-14 shrink-0 rounded-(--r)"
                >
                  <Image
                    src={p.images[0].src}
                    alt={p.images[0].alt}
                    fill
                    sizes="56px"
                    className={
                      p.images[0].transparent ? "object-contain p-1" : "rounded-(--r) object-cover"
                    }
                  />
                </div>
              </ViewTransition>
              <span className="min-w-0 flex-1 truncate">{p.name}</span>
              <span>{formatTL(p.price)}</span>
              <button
                type="button"
                aria-label={`${p.name} sepetten çıkar`}
                onClick={() => remove(p.id)}
                className="grid size-11 shrink-0 place-items-center rounded-(--r) hover:bg-c1"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 flex justify-between font-mono text-sm">
        <span>ara toplam</span>
        <span>{formatTL(sub)}</span>
      </p>
      <div className="mt-3 flex gap-2">
        <Link href="/sepet" className={`${btn} bg-ink text-page hover:bg-c2 hover:text-ink`}>
          Sepete git
        </Link>
        <button type="button" onClick={hide} className={`${btn} hover:bg-c2`}>
          Alışverişe devam
        </button>
      </div>
    </div>
  );
}
