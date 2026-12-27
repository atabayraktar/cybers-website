"use client";
import { useRef } from "react";
import { useScramble, type ScrambleTrigger } from "@/lib/hooks/useScramble";

type Props = { text: string; trigger?: ScrambleTrigger; className?: string };

/**
 * The real text is there once: transparent, it holds the width and is what screen readers, search engines
 * and AI bots read. The scrambled overlay is painted from an attribute, so its symbols are never page text.
 */
export function ScrambleText({ text, trigger = "mount", className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useScramble(text, trigger, ref);
  return (
    <span ref={ref} className={`relative inline-block align-bottom ${className ?? ""}`}>
      <span className="leading-[inherit] opacity-0">{text}</span>
      <span
        aria-hidden
        data-shown={shown}
        className="absolute inset-0 overflow-visible leading-[inherit] whitespace-pre-wrap before:content-[attr(data-shown)]"
      />
    </span>
  );
}
