/** Flies a copy of the product image from `from` to the header cart icon. Reduced motion: no flight. */
export function flyToCart(src: string, from: DOMRect) {
  const target = document.getElementById("cart-icon")?.getBoundingClientRect();
  if (!target || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const size = 72;
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  img.setAttribute("aria-hidden", "true");
  Object.assign(img.style, {
    position: "fixed",
    left: `${from.left + from.width / 2 - size / 2}px`,
    top: `${from.top + from.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    objectFit: "contain",
    zIndex: "60",
    pointerEvents: "none",
  });
  document.body.appendChild(img);
  const dx = target.left + target.width / 2 - (from.left + from.width / 2);
  const dy = target.top + target.height / 2 - (from.top + from.height / 2);
  img
    .animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) scale(0.25)`, opacity: 0.4 },
      ],
      { duration: 600, easing: "cubic-bezier(.5,0,.8,.4)" },
    )
    .finished.then(
      () => img.remove(),
      () => img.remove(),
    );
}
