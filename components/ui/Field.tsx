import { ScrambleText } from "./ScrambleText";
import { useId, type InputHTMLAttributes } from "react";

type Props = { label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>;

export function Field({ label, error, className = "", ...rest }: Props) {
  const id = useId();
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label htmlFor={id} className="font-mono text-xs">
        <ScrambleText text={label} />
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-e` : undefined}
        {...rest}
        className={`min-h-11 rounded-(--r) bg-page px-3 font-mono text-sm text-ink ${error ? "border-[3px]" : "border-2"} border-ink`}
      />
      {error && (
        <p id={`${id}-e`} role="alert" className="font-mono text-xs font-bold">
          ! {error}
        </p>
      )}
    </div>
  );
}
