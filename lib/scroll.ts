import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => {
  lenis = l;
};

export function scrollToSection(id: string) {
  const el = id === "hero" ? document.body : document.getElementById(id);
  if (!el) return;
  // scroll-margin-top (globals.css) keeps the section clear of the fixed info bar
  const y =
    id === "hero"
      ? 0
      : el.getBoundingClientRect().top +
        window.scrollY -
        (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  if (lenis) lenis.scrollTo(y);
  else
    window.scrollTo({
      top: y,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
}

let locks = 0;
const scrolls = (el: Element) =>
  el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY);
/** Touch drags may only move a scroller (or a photo row, data-swipe) inside the open dialog, never the page (iOS ignores overflow). */
const holdTouch = (e: TouchEvent) => {
  for (let el = e.target as Element | null; el && el !== document.body; el = el.parentElement)
    if (scrolls(el) || el.hasAttribute("data-swipe")) return;
  if (e.cancelable) e.preventDefault();
};

/** Freezes page scroll (wheel, touch, Lenis) while a modal is open. Returns the unlock; locks nest. */
export function lockScroll() {
  if (locks++ === 0) {
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    document.addEventListener("touchmove", holdTouch, { passive: false });
  }
  return () => {
    if (--locks > 0) return;
    document.documentElement.style.overflow = "";
    document.removeEventListener("touchmove", holdTouch);
    lenis?.start();
  };
}

/**
 * Stops any smooth-scroll momentum and syncs Lenis to the page. Call before a client navigation, or
 * Lenis keeps easing toward its old target after Next has scrolled the new page to the top, and the
 * page opens halfway down.
 */
export function stopSmoothScroll() {
  lenis?.reset();
}
