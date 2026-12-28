"use client";
import { useShopInfo } from "@/components/layout/ShopInfo";
import { DiscountNote } from "./DiscountNote";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { ground } from "@/lib/theme/ground";
import { formatTL, cartTotal } from "@/lib/cart/calc";
import { useCart } from "@/lib/store/cart";
import { useCartUi } from "@/lib/store/cartUi";
import { useCartProducts } from "@/lib/store/catalog";

const btn =
  "inline-flex min-h-11 flex-1 items-center justify-center rounded-(--r) border-2 border-ink px-2 font-mono text-xs whitespace-nowrap transition-colors duration-200";

export function CartDropdown() {
  const { open, auto, nonce, hide } = useCartUi();
  const items = useCartProducts();
  const remove = useCart((s) => s.remove);
  const pathname = usePathname();
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  /* Pages that already show this product (home, shop, cart, checkout) own the name; the dropdown only
     takes it elsewhere. Cart and checkout matter: on "Sepete git" the dropdown is still open in the
     commit that mounts /sepet, and two equal names would cancel the morph. */
  const own = pathname === "/" || /^\/(shop|sepet|odeme)(\/|$)/.test(pathname);
  const { sub, discount } = cartTotal(
    items.map((p) => p.price),
    useShopInfo(),
  );

  useEffect(() => {
    if (!open || !auto || paused) return;
    const t = setTimeout(hide, 4000);
    return () => clearTimeout(t);
  }, [open, auto, paused, nonce, hide]);
  // tap outside or Escape closes at once; the trigger lives in the same parent and toggles by itself
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!ref.current?.parentElement?.contains(e.target as Node)) hide();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && hide();
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("keydown", key);
    };
  }, [open, hide]);
  useEffect(() => hide(), [pathname, hide]);

  return (
    <div
      ref={ref}
      inert={!open}
      data-lenis-prevent
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`absolute right-0 top-full mt-2 flex max-h-[calc(100dvh-6.5rem)] w-[min(22rem,calc(100vw-2rem))] origin-top-right flex-col rounded-(--r) border-2 border-ink bg-page p-4 text-ink transition-[opacity,translate,visibility] duration-120 land:p-3 ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"}`}
    >
      {items.length === 0 ? (
        <p className="py-4 text-center font-mono text-sm">sepetin boş.</p>
      ) : (
        <ul className="flex max-h-72 min-h-0 flex-col gap-3 overflow-y-auto overscroll-contain land:gap-1.5">
          {items.map((p) => (
            <li key={p.id} className="flex items-center gap-3 font-mono text-sm">
              <ViewTransition
                name={open && !own ? `product-${p.id}` : `cartdd-${p.id}`}
                share="morph"
                default="none"
              >
                <Link
                  href={`/shop/${p.slug}`}
                  aria-label={p.name}
                  style={{ background: ground(p) }}
                  className="relative size-14 shrink-0 land:size-11 rounded-(--r)"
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
                </Link>
              </ViewTransition>
              <Link
                href={`/shop/${p.slug}`}
                className="min-w-0 flex-1 truncate py-3 font-name font-bold underline-offset-4 hover:underline focus-visible:underline"
              >
                {p.name}
              </Link>
              <span>{formatTL(p.price)}</span>
              <button
                type="button"
                aria-label={`${p.name} sepetten çıkar`}
                onClick={() => remove(p.id)}
                className="grid size-11 shrink-0 place-items-center rounded-(--r) hover:bg-c1 hover:text-c1-on"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 flex justify-between font-mono land:mt-2 text-sm">
        <span>ara toplam</span>
        <span>
          {discount > 0 && <s className="mr-2 opacity-60">{formatTL(sub)}</s>}
          {formatTL(sub - discount)}
        </span>
      </p>
      {items.length > 0 && (
        <div className="mt-1 font-mono text-xs">
          <DiscountNote count={items.length} />
        </div>
      )}
      <div className="mt-3 flex shrink-0 gap-2 land:mt-2">
        <Link href="/sepet" className={`${btn} bg-ink text-page hover:bg-c2 hover:text-c2-on`}>
          Sepete git
        </Link>
        <button
          type="button"
          onClick={() => {
            hide();
            // nothing to continue on these pages, so go to the products
            if (pathname === "/" || /^\/(sepet|odeme)/.test(pathname)) router.push("/shop");
          }}
          className={`${btn} hover:bg-c2 hover:text-c2-on`}
        >
          Alışverişe devam
        </button>
      </div>
    </div>
  );
}
