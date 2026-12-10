"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAuthUi } from "@/lib/store/authUi";
import type { AddressInput } from "@/lib/checkout/validate";

const link = "underline underline-offset-4";

export function FinalStep({
  address,
  method,
  onNext,
}: {
  address: AddressInput;
  method: string;
  onNext: () => void;
}) {
  const [ok, setOk] = useState(false);
  const openLegal = useAuthUi((s) => s.openLegal);
  return (
    <div className="flex flex-col gap-4 font-mono text-sm">
      <p>
        <strong>{address.fullName}</strong>, {address.line}, {address.district} / {address.city}{" "}
        {address.postalCode}
        <br />
        {method}
      </p>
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
