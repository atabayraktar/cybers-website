"use client";
import { ScrambleText } from "@/components/ui/ScrambleText";

type Props = {
  title: string;
  summary?: string;
  open: boolean;
  done: boolean;
  locked: boolean;
  onOpen: () => void;
  children: React.ReactNode;
};

/** One accordion step. grid-rows 0fr -> 1fr animates both ways; the panel stays mounted. */
export function Step({ title, summary, open, done, locked, onOpen, children }: Props) {
  return (
    <section className="rounded-(--r) border-2 border-ink bg-page">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          disabled={locked}
          onClick={onOpen}
          className="flex min-h-14 w-full items-center justify-between gap-4 px-5 text-left font-display text-2xl disabled:opacity-40"
        >
          <span>
            <ScrambleText text={title} />
          </span>
          <span className="font-mono text-xs">
            {done && !open ? `${summary ?? "tamam"} ✓` : open ? "−" : "+"}
          </span>
        </button>
      </h2>
      <div
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <div className="px-5 pb-5">{children}</div>
        </div>
      </div>
    </section>
  );
}
