"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/**
 * Shared look for every shop control (category items, filter triggers, panel options): the header's
 * tape blocks. INK at rest; hover and the selected/open state switch to the element's slot colour,
 * set with `slotStyle` (falls back to slot 2 when the element sets none).
 */
export const chip =
  "inline-flex min-h-11 items-center gap-2 px-4 font-mono text-sm leading-none tracking-[0.02em] whitespace-nowrap transition-colors duration-150";
export const chipRest =
  "bg-ink text-white hover:bg-(--hover,var(--c-2)) hover:text-(--hover-on,var(--c-2-on))";
export const chipOn = "bg-(--hover,var(--c-2)) text-(--hover-on,var(--c-2-on))";
export const slotStyle = (n: number) =>
  ({ "--hover": `var(--c-${n})`, "--hover-on": `var(--c-${n}-on)` }) as React.CSSProperties;

export function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden
      className={`size-3 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${open ? "rotate-180" : ""}`}
    >
      <path d="M2 4.5 6 8l4-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

/**
 * Trigger + panel. The panel stays mounted and reveals with a clip-path wipe from the top (300ms
 * ease-soft, closes in 180ms), so opening and closing are both animated. Outside click and Escape
 * close it; Escape hands focus back to the trigger.
 */
export function Popover({
  label,
  active = false,
  align = "left",
  style,
  onOpen,
  children,
}: {
  label: ReactNode;
  /** Trigger shows as "on" while a value other than the default is set. */
  active?: boolean;
  align?: "left" | "right";
  style?: React.CSSProperties;
  onOpen?: (panel: HTMLDivElement) => void;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    if (panel.current) onOpen?.(panel.current);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open, onOpen]);

  const close = () => setOpen(false);

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        style={style}
        className={`${chip} ${open || active ? chipOn : chipRest}`}
      >
        {label}
        <Chevron open={open} />
      </button>
      <div
        ref={panel}
        id={id}
        inert={!open}
        className={`absolute top-full z-30 mt-2 border-2 border-ink bg-page text-ink shadow-[0_4px_0_rgb(17_17_17/0.1),0_14px_22px_rgb(17_17_17/0.14)] transition-[clip-path,opacity,translate,visibility] ${align === "right" ? "right-0" : "left-0"} ${
          open
            ? "visible translate-y-0 opacity-100 duration-300 ease-[cubic-bezier(.22,1,.36,1)] [clip-path:inset(0_-24px_-32px_-24px)]"
            : "invisible -translate-y-1 opacity-0 duration-180 ease-[cubic-bezier(.55,0,1,.45)] [clip-path:inset(0_-24px_100%_-24px)]"
        }`}
      >
        {children(close)}
      </div>
    </div>
  );
}
