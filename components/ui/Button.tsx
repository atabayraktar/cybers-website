import Link from "next/link";
import type { ButtonHTMLAttributes } from "react";
import { ScrambleText } from "./ScrambleText";
import { POOL_SIZE } from "@/lib/theme/palette";

type Variant = "solid" | "soft" | "ghost";
type Props = {
  label: string;
  variant?: Variant;
  /** Pastel index (0-13); hover color comes from pastel+5. */
  pastel?: number;
  href?: string;
  className?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">;

const base =
  "group inline-flex min-h-11 items-center justify-center gap-2 rounded-(--r) px-6 font-mono text-sm tracking-[0.02em] transition-colors duration-200 disabled:pointer-events-none disabled:opacity-40";
const variants: Record<Variant, string> = {
  solid: "bg-ink text-white hover:bg-(--hover) hover:text-(--hover-on)",
  soft: "bg-(--rest) text-(--rest-on) hover:bg-(--hover) hover:text-(--hover-on)",
  ghost: "border-2 border-ink bg-transparent text-ink hover:bg-(--hover) hover:text-(--hover-on)",
};

export function Button({
  label,
  variant = "solid",
  pastel = 0,
  href,
  className = "",
  ...rest
}: Props) {
  const style = {
    "--rest": `var(--c-${pastel % POOL_SIZE})`,
    "--rest-on": `var(--c-${pastel % POOL_SIZE}-on)`,
    "--hover": `var(--c-${(pastel + 5) % POOL_SIZE})`,
    "--hover-on": `var(--c-${(pastel + 5) % POOL_SIZE}-on)`,
  } as React.CSSProperties;
  const cls = `${base} ${variants[variant]} ${className}`;
  const text = <ScrambleText text={label} trigger="hover" />;
  if (href && /^(https?:|mailto:|tel:)/.test(href)) {
    return (
      <a href={href} className={cls} style={style} target="_blank" rel="noopener noreferrer">
        {text}
      </a>
    );
  }
  return href ? (
    <Link href={href} className={cls} style={style}>
      {text}
    </Link>
  ) : (
    <button className={cls} style={style} {...rest}>
      {text}
    </button>
  );
}
