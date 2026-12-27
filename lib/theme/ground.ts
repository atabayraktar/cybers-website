import type { Product } from "@/lib/api/types";
import { contrastRatio, onColor } from "./contrast";
import { productColor } from "./nameColors";
import { INK, PAGE_BG } from "./palette";
import { cssOn, cssVar, hoverSlot, productSlot } from "./slots";

type Shown = Pick<Product, "id" | "images">;

/** Behind a product photo: the photo's own backdrop, or the product's palette colour for a cut-out. */
export const ground = (p: Shown, i = 0) => p.images[i]?.bg ?? cssVar(productSlot(p.id));

/** Card colours. A photo with its backdrop keeps one colour: a hover colour would show its edges. */
export function cardColors(p: Shown, slot = productSlot(p.id), avoid: readonly number[] = []) {
  const bg = p.images[0]?.bg;
  const hover = hoverSlot(slot, avoid);
  const on = bg && onColor(bg);
  return {
    "--rest": bg ?? cssVar(slot),
    "--on": on ?? cssOn(slot),
    "--hover": bg ?? cssVar(hover),
    "--hover-on": on ?? cssOn(hover),
  } as React.CSSProperties;
}

/** The product page's title has the photo's colour; one that would vanish on the page is ink. */
export function titleColor(p: Shown) {
  const bg = p.images[0]?.bg;
  if (!bg) return productColor(p.id);
  return contrastRatio(bg, PAGE_BG) < 1.2 ? INK : bg;
}
