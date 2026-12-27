"use client";
import { Sticker } from "@/components/stickers/Sticker";
import { useEffect, useId, useRef, useState } from "react";
import { lockScroll } from "@/lib/scroll";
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
  const titleId = useId();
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
      return lockScroll();
    }
    const t = setTimeout(() => d.open && d.close(), 160);
    return () => clearTimeout(t);
  }, [open]);

  return (
    <dialog
      ref={ref}
      data-open={open}
      aria-labelledby={titleId}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`modal m-auto ${wide ? "w-[min(94vw,52rem)]" : "w-[min(92vw,34rem)] land:w-[min(92vw,44rem)]"} max-h-[88dvh] overscroll-contain land:max-h-[96dvh] overflow-x-hidden overflow-y-auto rounded-(--r) border-2 border-ink bg-page p-0 text-ink`}
    >
      <Glitch key={session} className="relative p-6 sm:p-8 land:px-6 land:py-4">
        <div className="mb-4 flex items-start justify-between gap-4 land:mb-2">
          <h2 id={titleId} className="font-display text-3xl land:text-2xl">
            <ScrambleText text={title} />
          </h2>
          {/* in the row, not floating: stickers never sit on text or buttons */}
          <span aria-hidden className="mr-auto shrink-0">
            <Sticker name="heart-mug" size={34} angle={5} />
          </span>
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
