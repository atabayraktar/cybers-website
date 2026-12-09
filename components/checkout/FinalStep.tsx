"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAuthUi } from "@/lib/store/authUi";
import type { AddressInput } from "@/lib/checkout/validate";
import type { Retained } from "./PaymentStep";

const link = "underline underline-offset-4";

export function FinalStep({
  address,
  card,
  method,
  onPlace,
}: {
  address: AddressInput;
  card: Retained;
  method: string;
  onPlace: () => void;
}) {
  const [ok, setOk] = useState(false);
  const openLegal = useAuthUi((s) => s.openLegal);
  return (
    <div className="flex flex-col gap-4 font-mono text-sm">
      <p>
        <strong>{address.fullName}</strong>, {address.line}, {address.district} / {address.city}{" "}
        {address.postalCode}
        <br />
        {method} · {card.brand} •••• {card.last4}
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
        label="Siparişi tamamla"
        pastel={3}
        disabled={!ok}
        className="self-start"
        onClick={onPlace}
      />
    </div>
  );
}
