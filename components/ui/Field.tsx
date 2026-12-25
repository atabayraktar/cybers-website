import { ScrambleText } from "./ScrambleText";
import { useId, type InputHTMLAttributes } from "react";

type Props = { label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>;

const RED = "#d92d20";

/**
 * Labelled input. An error turns the border red and sits inside the input on the right,
 * so the field never grows and the form does not jump when errors appear.
 */
export function Field({ label, error, className = "", ...rest }: Props) {
  const id = useId();
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={id} className="font-mono text-xs" style={error ? { color: RED } : undefined}>
        <ScrambleText text={label} />
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-e` : undefined}
          {...rest}
          // keep typed text clear of the message (about one mono ch per letter at 11px), at most 60 %
          style={
            error ? { paddingRight: `min(60%, calc(${error.length * 0.8}ch + 1.5rem))` } : undefined
          }
          className={`min-h-11 w-full rounded-(--r) border-2 bg-page px-3 font-mono text-sm text-ink ${error ? "border-[#d92d20] outline-[#d92d20]" : "border-ink"}`}
        />
        {error && (
          <span
            id={`${id}-e`}
            role="alert"
            title={error}
            style={{ color: RED }}
            className="pointer-events-none absolute right-3 top-1/2 max-w-[58%] -translate-y-1/2 truncate font-mono text-[11px] font-bold"
          >
            {error}
          </span>
        )}
      </div>
    </div>
  );
}
