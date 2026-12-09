"use client";
import { ProfileMenu } from "@/components/account/ProfileMenu";
import { CartDropdown } from "@/components/cart/CartDropdown";
import { useCart } from "@/lib/store/cart";
import { useCartUi } from "@/lib/store/cartUi";
import { useHydrated } from "@/lib/store/catalog";

const btn =
  "relative grid size-10 place-items-center rounded-(--r) bg-ink text-page transition-[background-color,color,width,height] duration-200 hover:bg-c9 hover:text-c9-on max-lg:group-data-[shrunk=true]/hdr:size-9";

export function HeaderActions() {
  const count = useCart((s) => s.ids.length);
  useHydrated();
  const toggle = useCartUi((s) => s.toggle);

  return (
    <div className="pointer-events-auto fixed right-[clamp(1rem,2vw,2.5rem)] top-[calc(var(--infobar-h)+0.75rem)] z-40 flex gap-2">
      <ProfileMenu btnClass={btn} />
      <div className="relative">
        <button
          type="button"
          id="cart-icon"
          aria-label={`Sepet, ${count} ürün`}
          className={btn}
          onClick={toggle}
        >
          <svg
            viewBox="0 0 24 24"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 8h14l-1.2 11H6.2z" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" />
          </svg>
          {count > 0 && (
            <span className="absolute -right-1.5 -top-1.5 grid min-w-[18px] place-items-center rounded-(--r) bg-c12 px-1 font-mono text-[11px] leading-[18px] text-c12-on">
              {count}
            </span>
          )}
        </button>
        <CartDropdown />
      </div>
    </div>
  );
}
