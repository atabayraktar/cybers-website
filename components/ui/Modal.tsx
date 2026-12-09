"use client";
import { useEffect, useRef, useState } from "react";
import { Star } from "@/components/stickers/Star";
import { Burst } from "@/components/stickers/Burst";
import { Glitch } from "./Glitch";
import { ScrambleText } from "./ScrambleText";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
};

export function Modal({ open, onClose, title, children, wide }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [prevOpen, setPrevOpen] = useState(open);
  const [session, setSession] = useState(0);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setSession((s) => s + 1);
  }

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open) {
      if (!d.open) d.showModal();
      document.documentElement.style.overflow = "hidden";
      return () => {
        document.documentElement.style.overflow = "";
      };
    }
    const t = setTimeout(() => d.open && d.close(), 160);
    return () => clearTimeout(t);
  }, [open]);

  return (
    <dialog
      ref={ref}
      data-open={open}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`modal m-auto ${wide ? "w-[min(94vw,52rem)]" : "w-[min(92vw,34rem)]"} max-h-[88dvh] overflow-x-hidden overflow-y-auto rounded-(--r) border-2 border-ink bg-page p-0 text-ink`}
    >
      <Glitch key={session} className="relative p-6 sm:p-8">
        <span aria-hidden className="pointer-events-none absolute left-1 top-1 z-0 max-sm:hidden">
          <Star size={44} angle={5} color="var(--c-3)" />
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-1 right-1 z-0 max-sm:hidden"
        >
          <Burst size={48} angle={11} color="var(--c-7)" />
        </span>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id="modal-title" className="font-display text-3xl">
            <ScrambleText text={title} />
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="group relative grid size-9 shrink-0 place-items-center rounded-(--r) bg-ink font-mono text-lg leading-none text-page transition-colors before:absolute before:-inset-1 before:content-[''] hover:bg-c5 hover:text-c5-on"
          >
            <span
              aria-hidden
              className="inline-block transition-transform duration-200 group-hover:rotate-90"
            >
              ×
            </span>
          </button>
        </div>
        {children}
      </Glitch>
    </dialog>
  );
}
