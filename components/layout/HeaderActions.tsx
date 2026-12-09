"use client";
import { ProfileMenu } from "@/components/account/ProfileMenu";
import { CartDropdown } from "@/components/cart/CartDropdown";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { useCart } from "@/lib/store/cart";
import { useCartUi } from "@/lib/store/cartUi";
import { useHydrated } from "@/lib/store/catalog";

/**
 * Same tape-label language as the side menu: sharp INK blocks, mono lowercase, hover crossfades to
 * a slot colour and scrambles the label. Open state keeps the slot colour on.
 */
const btn =
  "relative inline-flex items-stretch bg-ink font-mono text-xs tracking-[0.02em] text-white transition-[background-color,color] duration-150 hover:bg-(--hover) hover:text-(--hover-on) aria-expanded:bg-(--hover) aria-expanded:text-(--hover-on) max-lg:group-data-[shrunk=true]/hdr:text-[10px]";
const pad =
  "px-2.5 py-1.5 max-lg:group-data-[shrunk=true]/hdr:px-1.5 max-lg:group-data-[shrunk=true]/hdr:py-1";
const slot = (n: number) =>
  ({ "--hover": `var(--c-${n})`, "--hover-on": `var(--c-${n}-on)` }) as React.CSSProperties;

export function HeaderActions() {
  const count = useCart((s) => s.ids.length);
  useHydrated();
  const toggle = useCartUi((s) => s.toggle);

  return (
    <div className="pointer-events-auto fixed top-[calc(var(--infobar-h)+1rem)] right-[clamp(1rem,2vw,2.5rem)] z-40 flex items-start gap-1">
      <ProfileMenu btnClass={`${btn} ${pad}`} style={slot(9)} />
      <div className="relative">
        <button
          type="button"
          id="cart-icon"
          aria-label={`Sepet, ${count} ürün`}
          className={btn}
          style={slot(4)}
          onClick={toggle}
        >
          <span className={pad}>
            <ScrambleText text="sepet" trigger="hover" />
          </span>
          {/* count strip: a second piece of tape stuck on the end, scrambles when it changes */}
          <span
            aria-hidden
            className={`grid min-w-7 place-items-center px-1.5 tabular-nums transition-colors duration-150 ${count > 0 ? "bg-c12 text-c12-on" : "bg-white/15"}`}
          >
            <ScrambleText key={count} text={String(count)} />
          </span>
        </button>
        <CartDropdown />
      </div>
    </div>
  );
}
