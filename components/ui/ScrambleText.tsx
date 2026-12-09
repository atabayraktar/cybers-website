"use client";
import { useRef } from "react";
import { useScramble, type ScrambleTrigger } from "@/lib/hooks/useScramble";

type Props = { text: string; trigger?: ScrambleTrigger; className?: string };

/** Hidden real text holds the width; the scrambled overlay sits on top. Screen readers get the real text. */
export function ScrambleText({ text, trigger = "mount", className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useScramble(text, trigger, ref);
  return (
    <span ref={ref} className={`relative inline-block align-bottom ${className ?? ""}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="invisible leading-[inherit]">
        {text}
      </span>
      <span
        aria-hidden
        className="absolute inset-0 overflow-visible leading-[inherit] whitespace-pre-wrap"
      >
        {shown}
      </span>
    </span>
  );
}
