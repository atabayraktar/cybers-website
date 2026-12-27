"use client";
import { useId, useState, type InputHTMLAttributes } from "react";
import { ScrambleText } from "./ScrambleText";

type Props = { label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>;

const RED = "#d92d20";

/**
 * Labelled input. An error turns the border red and sits inside the input on the right,
 * so the field never grows and the form does not jump when errors appear.
 * A password gets an eye button that shows what was typed.
 */
export function Field({ label, error, className = "", type, ...rest }: Props) {
  const id = useId();
  const [seen, setSeen] = useState(false);
  const secret = type === "password";
  const eye = secret ? "2.75rem" : "0rem";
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
          type={secret && seen ? "text" : type}
          // keep typed text clear of the message (about one mono ch per letter at 11px), at most 60 %
          style={{
            paddingRight: error
              ? `calc(min(60%, ${error.length * 0.8}ch + 1.5rem) + ${eye})`
              : secret
                ? eye
                : undefined,
          }}
          className={`min-h-11 w-full rounded-(--r) border-2 bg-page px-3 font-mono text-sm text-ink ${error ? "border-[#d92d20] outline-[#d92d20]" : "border-ink"}`}
        />
        {error && (
          <span
            id={`${id}-e`}
            role="alert"
            title={error}
            style={{ color: RED, right: `calc(0.75rem + ${eye})` }}
            className="pointer-events-none absolute top-1/2 max-w-[58%] -translate-y-1/2 truncate font-mono text-[11px] font-bold"
          >
            {error}
          </span>
        )}
        {secret && (
          <button
            type="button"
            aria-label={seen ? "Şifreyi gizle" : "Şifreyi göster"}
            aria-pressed={seen}
            title={seen ? "gizle" : "göster"}
            onClick={() => setSeen(!seen)}
            className="group absolute inset-y-0 right-0 grid w-11 place-items-center text-ink"
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5 transition-transform duration-150 group-hover:scale-115 motion-reduce:transition-none"
            >
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
              {/* the line draws itself across the eye while the password is hidden */}
              <path
                d="M4 20L20 4"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={seen ? 1 : 0}
                className={`transition-[stroke-dashoffset,opacity] duration-200 motion-reduce:transition-none ${seen ? "opacity-0" : ""}`}
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
