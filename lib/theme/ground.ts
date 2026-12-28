import type { Product } from "@/lib/api/types";
import { contrastRatio, onColor } from "./contrast";
import { productColor } from "./nameColors";
import { INK, PAGE_BG } from "./palette";
import { cardHoverSlot, cardSlot, productSlot } from "./slots";

type Shown = Pick<Product, "id" | "images">;

/** Behind a product photo: the photo's own backdrop, or the product's palette colour for a cut-out. */
export const ground = (p: Shown, i = 0) => p.images[i]?.bg ?? cardSlot(productSlot(p.id)).bg;

/** Card colours. A photo with its backdrop keeps one colour: a hover colour would show its edges. */
export function cardColors(p: Shown, slot = productSlot(p.id), avoid: readonly number[] = []) {
  const bg = p.images[0]?.bg;
  const rest = cardSlot(slot);
  const hover = cardHoverSlot(slot, avoid);
  const on = bg && onColor(bg);
  return {
    "--rest": bg ?? rest.bg,
    "--on": on ?? rest.on,
    "--hover": bg ?? hover.bg,
    "--hover-on": on ?? hover.on,
  } as React.CSSProperties;
}

/** The product page's title has the photo's colour; one that would vanish on the page is ink. */
export function titleColor(p: Shown) {
  const bg = p.images[0]?.bg;
  if (!bg) return productColor(p.id);
  return contrastRatio(bg, PAGE_BG) < 1.2 ? INK : bg;
}
