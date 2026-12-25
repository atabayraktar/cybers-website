"use client";
import { useEffect, useRef } from "react";

type Box = { x: number; y: number; w: number; h: number };
/** Clear space kept around every sticker, how far it may move, and the search step (px). */
const GAP = 18;
const REACH = 520;
const STEP = 20;

const hit = (a: Box, b: Box, gap: number) =>
  a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y;

/** Everything a sticker must not touch: text lines, media, and any box with its own fill or border. */
function obstacles(root: HTMLElement, spots: HTMLElement[], from: DOMRect): Box[] {
  const out: Box[] = [];
  const add = (r: DOMRect) => {
    if (r.width > 3 && r.height > 3)
      out.push({ x: r.left - from.left, y: r.top - from.top, w: r.width, h: r.height });
  };
  const range = document.createRange();
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode: (n) =>
      n instanceof Element && (n.matches("[data-spot],script,style,.sr-only") || n === spots[0])
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
  });
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (n.nodeType === Node.TEXT_NODE) {
      if (!n.textContent?.trim()) continue;
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) add(r);
      continue;
    }
    const el = n as HTMLElement;
    if (el.matches("img,svg,pre,canvas,input,textarea,select")) {
      add(el.getBoundingClientRect());
      continue;
    }
    if (spots.some((s) => el.contains(s))) continue;
    const c = getComputedStyle(el);
    const filled = c.backgroundColor !== "rgba(0, 0, 0, 0)" && c.backgroundColor !== "transparent";
    if (filled || parseFloat(c.borderTopWidth) > 0) add(el.getBoundingClientRect());
  }
  // the header is fixed, so it only matters for whatever sits at the very top of the page
  const top = from.top + scrollY;
  if (top < 200) {
    const hdr = document.querySelector("header");
    const base = hdr?.getBoundingClientRect().top ?? 0;
    hdr
      ?.querySelectorAll<HTMLElement>("[data-corner-logo],[data-side-nav] a,button[style]")
      .forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width)
          out.push({ x: r.left - from.left, y: r.top - base + 30 - top, w: r.width, h: r.height });
      });
  }
  return out;
}

/**
 * Keeps the sibling [data-spot] stickers off headings and content: each stays where it was designed
 * if that spot is free, otherwise it moves to the nearest free spot, and hides when there is none.
 */
export function StickerPlacer() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const parent = ref.current!.parentElement!;
    const spots = [...parent.querySelectorAll<HTMLElement>(":scope > [data-spot]")];
    const root = spots[0]?.offsetParent as HTMLElement | null;
    if (!root) return;

    const place = () => {
      for (const s of spots) s.style.inset = "";
      const from = root.getBoundingClientRect();
      const taken = obstacles(root, spots, from);
      const lane = innerWidth >= 1280 ? Math.min(240, Math.max(176, innerWidth * 0.12)) : 0;
      const minX = 10 + Math.max(0, lane - from.left);
      for (const s of spots) {
        const r = s.getBoundingClientRect();
        if (!r.width) continue;
        const home: Box = { x: r.left - from.left, y: r.top - from.top, w: r.width, h: r.height };
        const near = taken.filter(
          (b) => b.y < home.y + REACH + 200 && b.y + b.h > home.y - REACH - 200,
        );
        const free = (b: Box) =>
          b.x >= minX &&
          b.y >= 6 &&
          b.x + b.w <= from.width - 10 &&
          b.y + b.h <= from.height - 6 &&
          !near.some((o) => hit(b, o, GAP));
        let best: Box | null = free(home) ? home : null;
        if (!best) {
          let dist = Infinity;
          for (let dy = -REACH; dy <= REACH; dy += STEP)
            for (let x = minX; x <= from.width - home.w - 10; x += STEP) {
              const d = Math.hypot(x - home.x, dy);
              const b = { ...home, x, y: home.y + dy };
              if (d < dist && d <= REACH && free(b)) {
                dist = d;
                best = b;
              }
            }
        }
        s.toggleAttribute("data-placed", !!best);
        if (!best) continue;
        taken.push(best);
        if (best === home) continue;
        // left/top address the unscaled box; phones scale it down around its centre
        s.style.inset = `${best.y - (s.offsetHeight - home.h) / 2}px auto auto ${best.x - (s.offsetWidth - home.w) / 2}px`;
      }
    };

    let t = 0;
    const queue = () => {
      clearTimeout(t);
      t = window.setTimeout(place, 120);
    };
    const ro = new ResizeObserver(queue);
    ro.observe(root);
    void document.fonts.ready.then(queue);
    return () => {
      clearTimeout(t);
      ro.disconnect();
    };
  }, []);
  return <span ref={ref} hidden />;
}
