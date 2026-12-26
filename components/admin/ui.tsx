"use client";
import { useId, type ReactNode, type TextareaHTMLAttributes } from "react";

/** Fixed pastels from the site's palette: the shuffled pool can hand out near-black, useless for a tool. */
export const PASTEL = [
  "#c9b6ff",
  "#bdf5d8",
  "#fff06b",
  "#a8d8ff",
  "#ffb3e6",
  "#ffc59e",
  "#ff8a8a",
] as const;
export const pastel = (i: number) => PASTEL[((i % PASTEL.length) + PASTEL.length) % PASTEL.length];

const tape =
  "inline-flex min-h-11 items-center gap-2 px-3 font-mono text-xs transition-colors duration-150";

/** Section block: a tape label on a bordered box. */
export function Box({
  title,
  hint,
  color,
  children,
}: {
  title: string;
  hint?: string;
  color: string;
  children: ReactNode;
}) {
  return (
    <section className="border-2 border-ink">
      <header
        style={{ background: color }}
        className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b-2 border-ink px-4 py-3"
      >
        <h2 className="font-display text-xl leading-none">{title}</h2>
        {hint && <p className="font-mono text-xs">{hint}</p>}
      </header>
      <div className="flex flex-col gap-4 p-4">{children}</div>
    </section>
  );
}

export function Area({
  label,
  ...rest
}: { label: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-mono text-xs">
        {label}
      </label>
      <textarea
        id={id}
        rows={3}
        {...rest}
        className="field-sizing-content min-h-24 w-full resize-y border-2 border-ink bg-page px-3 py-2 font-mono text-sm leading-relaxed"
      />
    </div>
  );
}

export function Toggle({
  on,
  onChange,
  label,
  hideLabel,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  label: string;
  hideLabel?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={hideLabel ? label : undefined}
      onClick={() => onChange(!on)}
      className="group inline-flex min-h-11 shrink-0 items-center gap-2.5 font-mono text-sm"
    >
      <span
        className={`flex h-6 w-11 border-2 border-ink p-0.5 transition-colors duration-200 ${on ? "bg-[#bdf5d8]" : "bg-page"}`}
      >
        <span
          className={`h-full w-4 bg-ink transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${on ? "translate-x-[1.125rem]" : ""}`}
        />
      </span>
      {!hideLabel && label}
    </button>
  );
}

/** One choice out of a few, as tape labels. */
export function Chips<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string; count?: number }[];
  onChange: (id: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o, i) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          style={{ "--h": pastel(i) } as React.CSSProperties}
          className={`${tape} border-2 border-ink ${value === o.id ? "bg-(--h) font-bold" : "bg-page hover:bg-(--h)"}`}
        >
          {o.label}
          {o.count !== undefined && <span className="tabular-nums opacity-60">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

const ICONS = {
  up: "M12 19V5M6 11l6-6 6 6",
  down: "M12 5v14M6 13l6 6 6-6",
  left: "M19 12H5M11 6l-6 6 6 6",
  right: "M5 12h14M13 6l6 6-6 6",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  close: "M6 6l12 12M18 6L6 18",
  plus: "M12 5v14M5 12h14",
  scissors:
    "M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.5 8L20 18M8.5 16L20 6",
} as const;
export type IconName = keyof typeof ICONS;

export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

export function IconButton({
  icon,
  label,
  onClick,
  disabled,
  danger,
  small,
}: {
  icon: IconName;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  small?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`grid shrink-0 place-items-center border-2 border-ink bg-page transition-colors duration-150 disabled:opacity-25 ${small ? "size-8" : "size-11"} ${danger ? "hover:bg-[#ff8a8a]" : "hover:bg-[#fff06b]"}`}
    >
      <Icon name={icon} className={small ? "size-4" : "size-5"} />
    </button>
  );
}

/** Up / down / delete for a row of an ordered list. */
export function RowTools({
  i,
  count,
  onMove,
  onRemove,
  name,
}: {
  i: number;
  count: number;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
  name: string;
}) {
  return (
    <span className="flex gap-1">
      <IconButton
        icon="up"
        label={`${name}: yukarı al`}
        disabled={i === 0}
        onClick={() => onMove(-1)}
      />
      <IconButton
        icon="down"
        label={`${name}: aşağı al`}
        disabled={i === count - 1}
        onClick={() => onMove(1)}
      />
      <IconButton icon="trash" label={`${name}: sil`} danger onClick={onRemove} />
    </span>
  );
}
