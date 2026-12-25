import { getImageProps } from "next/image";

/** `sizes` of the first image on the product page (ProductImages). Preloads must use the same value to hit the cache. */
export const DETAIL_SIZES = "(min-width:1024px) 40vw, 100vw";

const loading = new Map<string, Promise<void>>();

/**
 * Downloads and decodes the product page's first image (same srcset/sizes as ProductImages), once per src.
 * The shared-image morph snapshots the new page right after navigation; if this photo is not ready by then
 * the card photo fades into an empty frame instead of flying into place.
 */
export function preloadDetailImage(src: string): Promise<void> {
  let p = loading.get(src);
  if (!p) {
    const { props } = getImageProps({ src, alt: "", fill: true, sizes: DETAIL_SIZES });
    const img = new window.Image();
    if (props.sizes) img.sizes = props.sizes;
    if (props.srcSet) img.srcset = props.srcSet;
    img.src = props.src;
    p = img.decode().catch(() => undefined);
    loading.set(src, p);
  }
  return p;
}
