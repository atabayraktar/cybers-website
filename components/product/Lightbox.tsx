"use client";
import { useEffect, useRef, useState } from "react";
import type { Product, ProductImage } from "@/lib/api/types";
import { lockScroll } from "@/lib/scroll";
import { ground } from "@/lib/theme/ground";
import { ProductPhoto } from "./ProductPhoto";

const ZOOM = 2.5;
const MAX = 4;
/** How far a drag has to go to turn to the next photo, px. */
const TURN = 60;

/**
 * One photo: tap to zoom at that spot, drag to look around, pinch or wheel for anything between.
 * Unzoomed, a mouse drag swipes the row (touch scrolls it natively); zoomed, a drag past the edge turns.
 */
function Slide({
  image,
  bg,
  active,
  zoomed,
  onZoom,
  onDrag,
  onDrop,
  onTurn,
}: {
  image: ProductImage;
  bg: string;
  active: boolean;
  zoomed: boolean;
  onZoom: (on: boolean) => void;
  onDrag: (dx: number) => void;
  onDrop: () => void;
  onTurn: (by: 1 | -1) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLDivElement>(null);
  const view = useRef({ k: 1, x: 0, y: 0 });
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const moved = useRef(false);
  const dragging = useRef(false);
  /** How far the zoomed photo was pulled past its left or right edge, px. */
  const past = useRef(0);

  const show = (k: number, x: number, y: number, smooth: boolean) => {
    const { clientWidth: w, clientHeight: h } = box.current!;
    const edge = (v: number, size: number) => {
      const max = ((k - 1) * size) / 2;
      return Math.min(max, Math.max(-max, v));
    };
    view.current = { k, x: edge(x, w), y: edge(y, h) };
    const s = img.current!.style;
    s.transition = smooth ? "transform 320ms cubic-bezier(.22,1,.36,1)" : "none";
    s.transform = `translate(${view.current.x}px, ${view.current.y}px) scale(${k})`;
    onZoom(k > 1.01);
  };
  /** Keeps the spot under the finger or pointer where it is. */
  const zoomAt = (to: number, cx: number, cy: number, smooth: boolean) => {
    const k = Math.min(MAX, Math.max(1, to));
    const r = box.current!.getBoundingClientRect();
    const px = cx - r.left - r.width / 2;
    const py = cy - r.top - r.height / 2;
    const v = view.current;
    show(k, px - ((px - v.x) * k) / v.k, py - ((py - v.y) * k) / v.k, smooth);
  };
  const latest = useRef(zoomAt);
  const pan = useRef(show);
  useEffect(() => {
    latest.current = zoomAt;
    pan.current = show;
  });

  useEffect(() => {
    if (active) return;
    view.current = { k: 1, x: 0, y: 0 };
    if (img.current) img.current.style.transform = "";
  }, [active]);
  useEffect(() => {
    const el = box.current!;
    // not passive: a trackpad pinch must not zoom the whole page
    const wheel = (e: WheelEvent) => {
      // sideways: the row scrolls by itself, or the zoomed photo moves
      if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        const v = view.current;
        if (v.k <= 1.01) return;
        e.preventDefault();
        pan.current(v.k, v.x - e.deltaX, v.y - e.deltaY, false);
        return;
      }
      e.preventDefault();
      const speed = e.ctrlKey ? 0.01 : 0.002;
      latest.current(view.current.k * Math.exp(-e.deltaY * speed), e.clientX, e.clientY, false);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);

  const down = (e: React.PointerEvent) => {
    if (e.button) return;
    if (!fingers.current.size) {
      moved.current = false;
      past.current = 0;
    }
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (zoomed || fingers.current.size > 1) box.current!.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    const was = fingers.current.get(e.pointerId);
    if (!was) return;
    const other = [...fingers.current].find(([id]) => id !== e.pointerId)?.[1];
    if (!other && !moved.current && Math.hypot(e.clientX - was.x, e.clientY - was.y) < 8) return;
    moved.current = true;
    const v = view.current;
    if (other) {
      past.current = 0;
      const before = Math.hypot(was.x - other.x, was.y - other.y);
      const after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
      zoomAt(
        (v.k * after) / Math.max(1, before),
        (e.clientX + other.x) / 2,
        (e.clientY + other.y) / 2,
        false,
      );
    } else if (v.k > 1.01) {
      const x = v.x + e.clientX - was.x;
      show(v.k, x, v.y + e.clientY - was.y, false);
      const extra = x - view.current.x;
      past.current = extra ? past.current + extra : 0;
    } else if (e.pointerType === "mouse") {
      if (!dragging.current) box.current!.setPointerCapture(e.pointerId);
      dragging.current = true;
      onDrag(e.clientX - was.x);
    }
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const up = (e: React.PointerEvent) => {
    if (!fingers.current.delete(e.pointerId)) return;
    if (dragging.current) {
      dragging.current = false;
      onDrop();
      return;
    }
    if (e.type !== "pointerup") return;
    if (moved.current) {
      if (Math.abs(past.current) > TURN) onTurn(past.current < 0 ? 1 : -1);
      return;
    }
    zoomAt(view.current.k > 1.01 ? 1 : ZOOM, e.clientX, e.clientY, true);
  };

  return (
    <div
      ref={box}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      style={{ background: bg, touchAction: zoomed ? "none" : "pan-x" }}
      className={`relative h-full w-full shrink-0 snap-center snap-always overflow-hidden select-none ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
    >
      <div ref={img} className="absolute inset-0">
        {/* a square as big as the screen allows; the backdrop fills the rest */}
        <div className="absolute top-1/2 left-1/2 aspect-square w-[min(100%,100dvh-6rem)] -translate-1/2">
          <ProductPhoto image={image} draggable={false} sizes="200vw" cutout="object-contain p-4" />
        </div>
      </div>
    </div>
  );
}

const tile =
  "grid size-11 place-items-center bg-ink font-mono text-lg leading-none text-white transition-[background-color,color,opacity] duration-200 hover:bg-white hover:text-ink disabled:pointer-events-none disabled:opacity-0";

/** Full-screen photos of one product. `start`: which one to open with; null closes. */
export function Lightbox({
  product,
  start,
  onClose,
}: {
  product: Product;
  start: number | null;
  onClose: (at: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const open = start !== null;
  // the photos are loaded only once somebody opens them, and stay for the closing animation
  const [used, setUsed] = useState(false);
  if (open && !used) setUsed(true);
  const count = product.images.length;

  useEffect(() => {
    const d = ref.current!;
    if (start !== null) {
      if (!d.open) d.showModal();
      row.current!.scrollTo({ left: start * row.current!.clientWidth, behavior: "instant" });
      return lockScroll();
    }
    const t = setTimeout(() => d.open && d.close(), 160);
    return () => clearTimeout(t);
  }, [start]);

  const go = (i: number) => {
    const el = row.current!;
    if (i < 0 || i >= count) return;
    setZoomed(false);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: calm ? "instant" : "smooth" });
  };
  // mouse swipe: the row follows the pointer without snapping, then glides to a photo
  const swipe = useRef<{ from: number; dx: number } | null>(null);
  const settle = useRef(0);
  useEffect(() => () => clearTimeout(settle.current), []);
  const drag = (dx: number) => {
    const el = row.current!;
    if (!swipe.current) {
      clearTimeout(settle.current);
      swipe.current = { from: Math.round(el.scrollLeft / Math.max(1, el.clientWidth)), dx: 0 };
      el.style.scrollSnapType = "none";
    }
    swipe.current.dx += dx;
    el.scrollLeft -= dx;
  };
  const drop = () => {
    const s = swipe.current;
    if (!s) return;
    swipe.current = null;
    const to = s.from + (Math.abs(s.dx) > TURN ? (s.dx < 0 ? 1 : -1) : 0);
    go(Math.min(count - 1, Math.max(0, to)));
    // snapping back on mid-glide would make the row jump
    settle.current = window.setTimeout(() => {
      row.current?.style.removeProperty("scroll-snap-type");
    }, 700);
  };
  const close = () => {
    setZoomed(false);
    onClose(at);
  };

  return (
    <dialog
      ref={ref}
      data-open={open}
      data-lenis-prevent
      aria-label={`${product.name} fotoğrafları`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(at - 1);
        if (e.key === "ArrowRight") go(at + 1);
      }}
      style={{ background: ground(product, at) }}
      className="modal m-0 h-dvh max-h-none w-dvw max-w-none overflow-hidden border-0 p-0"
    >
      <div
        ref={row}
        data-swipe
        onScroll={(e) => {
          const el = e.currentTarget;
          const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
          if (i !== at) {
            setAt(i);
            setZoomed(false);
          }
        }}
        className={`flex h-full snap-x snap-mandatory overscroll-contain [scrollbar-width:none] ${zoomed ? "overflow-x-hidden" : "overflow-x-auto"}`}
      >
        {used &&
          product.images.map((img, i) => (
            <Slide
              key={i}
              image={img}
              bg={ground(product, i)}
              active={open && i === at}
              zoomed={zoomed && i === at}
              onZoom={setZoomed}
              onDrag={drag}
              onDrop={drop}
              onTurn={(by) => go(i + by)}
            />
          ))}
      </div>
      <button
        type="button"
        aria-label="Kapat"
        onClick={close}
        className={`${tile} group absolute top-3 right-3`}
      >
        <span
          aria-hidden
          className="inline-block transition-transform duration-200 group-hover:rotate-90"
        >
          ×
        </span>
      </button>
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Önceki fotoğraf"
            disabled={at === 0}
            onClick={() => go(at - 1)}
            className={`${tile} absolute bottom-3 left-3 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2`}
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Sonraki fotoğraf"
            disabled={at >= count - 1}
            onClick={() => go(at + 1)}
            className={`${tile} absolute right-3 bottom-3 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2`}
          >
            →
          </button>
          <span
            aria-live="polite"
            className="absolute bottom-3 left-1/2 grid h-11 -translate-x-1/2 place-items-center bg-ink px-3 font-mono text-sm text-white tabular-nums"
          >
            {at + 1} / {count}
          </span>
        </>
      )}
    </dialog>
  );
}
