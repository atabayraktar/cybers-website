"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAuthUi } from "@/lib/store/authUi";
import { NOTE_MAX, type AddressInput } from "@/lib/checkout/validate";

const link = "underline underline-offset-4";

export function FinalStep({
  address,
  method,
  note,
  onNote,
  onNext,
}: {
  address: AddressInput;
  method: string;
  note: string;
  onNote: (v: string) => void;
  onNext: () => void;
}) {
  const [ok, setOk] = useState(false);
  const openLegal = useAuthUi((s) => s.openLegal);
  return (
    <div className="flex flex-col gap-4 font-mono text-sm">
      <p>
        <strong>{address.fullName}</strong>, {address.line}, {address.district} / {address.city}
        <br />
        {method}
      </p>
      <label className="flex flex-col gap-1">
        <span className="text-xs">sipariş notu (isteğe bağlı)</span>
        <textarea
          rows={3}
          maxLength={NOTE_MAX}
          value={note}
          placeholder="hediye paketi, teslimat için bir not…"
          onChange={(e) => onNote(e.target.value)}
          className="field-sizing-content min-h-24 w-full resize-y rounded-(--r) border-2 border-ink bg-page px-3 py-2 leading-relaxed text-ink"
        />
      </label>
      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={ok}
          onChange={(e) => setOk(e.target.checked)}
          className="mt-0.5 size-5 shrink-0 accent-black"
        />
        <span>
          <button
            type="button"
            className={link}
            onClick={() => openLegal("mesafeli-satis-sozlesmesi")}
          >
            Mesafeli satış sözleşmesini
          </button>{" "}
          ve{" "}
          <button
            type="button"
            className={link}
            onClick={() => openLegal("on-bilgilendirme-formu")}
          >
            ön bilgilendirme formunu
          </button>{" "}
          okudum, onaylıyorum
        </span>
      </label>
      <Button
        type="button"
        label="ödemeye geç"
        pastel={3}
        disabled={!ok}
        className="self-start"
        onClick={onNext}
      />
    </div>
  );
}
