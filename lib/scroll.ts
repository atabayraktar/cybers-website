import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => {
  lenis = l;
};

export function scrollToSection(id: string) {
  const el = id === "hero" ? document.body : document.getElementById(id);
  if (!el) return;
  const y = id === "hero" ? 0 : el.getBoundingClientRect().top + window.scrollY;
  if (lenis) lenis.scrollTo(y);
  else
    window.scrollTo({
      top: y,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
}
