"use client";
import { useEffect } from "react";

/** On a product click, records how far the image is from the screen centre so the morph can detour through it. */
export function VtOrigin() {
  useEffect(() => {
    const on = (e: MouseEvent) => {
      const el = (e.target as Element).closest("a")?.querySelector<HTMLElement>("[data-vt]");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const s = document.documentElement.style;
      s.setProperty("--vt-dx", `${innerWidth / 2 - (r.left + r.width / 2)}px`);
      s.setProperty("--vt-dy", `${innerHeight / 2 - (r.top + r.height / 2)}px`);
    };
    document.addEventListener("click", on, true);
    return () => document.removeEventListener("click", on, true);
  }, []);
  return null;
}
