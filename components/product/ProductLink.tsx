"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { preloadDetailImage } from "@/lib/product/detailImage";
import { stopSmoothScroll } from "@/lib/scroll";

/** Longest we hold a click while the product photo finishes loading; after that we navigate anyway. */
const MAX_WAIT = 700;

/**
 * Link to a product page that gets the page's main photo ready first, so the shared-image morph has a
 * real photo to land on: preload starts on hover / touch / focus, and a click waits (briefly) for it.
 */
export function ProductLink({
  href,
  imageSrc,
  ...rest
}: ComponentProps<typeof Link> & { href: string; imageSrc: string }) {
  const router = useRouter();
  const warm = () => void preloadDetailImage(imageSrc);
  return (
    <Link
      href={href}
      onPointerEnter={warm}
      onTouchStart={warm}
      onFocus={warm}
      onClick={(e) => {
        if (
          e.defaultPrevented ||
          e.button !== 0 ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey
        )
          return;
        e.preventDefault();
        void Promise.race([
          preloadDetailImage(imageSrc),
          new Promise((r) => setTimeout(r, MAX_WAIT)),
        ]).then(() => {
          stopSmoothScroll();
          router.push(href);
        });
      }}
      {...rest}
    />
  );
}
