"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import type { SavedCard } from "@/lib/api/types";
import { toRetained, validateCard, type CardErrors, type CardInput } from "@/lib/checkout/card";
import { useAccount } from "@/lib/store/account";
import { useAuth } from "@/lib/store/auth";

export type Retained = Omit<SavedCard, "id">;
const blank: CardInput = { number: "", holder: "", expiry: "", cvc: "" };

/** Raw card fields live in local state only; just brand + last4 go up (G13). Mock: nothing is charged. */
export function PaymentStep({ onDone }: { onDone: (c: Retained) => void }) {
  const user = useAuth((s) => s.user);
  const cards = useAccount((s) => s.cards);
  const [pick, setPick] = useState<string>(cards[0]?.id ?? "new");
  const [v, setV] = useState(blank);
  const [errors, setErrors] = useState<CardErrors>({});
  const set = (k: keyof CardInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setV({ ...v, [k]: e.target.value });
  const saved = user ? cards.find((c) => c.id === pick) : undefined;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (saved) return onDone({ brand: saved.brand, last4: saved.last4, holder: saved.holder });
    const er = validateCard(v);
    setErrors(er);
    if (Object.keys(er).length) return;
    onDone(toRetained(v));
    setV(blank);
  }
  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      {user && cards.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 font-mono text-xs">kayıtlı kartların</legend>
          {[
            ...cards.map((c) => ({ id: c.id, text: `${c.brand} •••• ${c.last4}` })),
            { id: "new", text: "yeni kart" },
          ].map((o) => (
            <label
              key={o.id}
              className="flex min-h-11 items-center gap-3 rounded-(--r) border-2 border-ink px-3 font-mono text-sm"
            >
              <input
                type="radio"
                name="card"
                checked={pick === o.id}
                onChange={() => setPick(o.id)}
                className="size-4 accent-black"
              />
              {o.text}
            </label>
          ))}
        </fieldset>
      )}
      {!saved && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="kart numarası"
            inputMode="numeric"
            autoComplete="cc-number"
            value={v.number}
            onChange={set("number")}
            error={errors.number}
          />
          <Field
            label="kart üzerindeki ad"
            autoComplete="cc-name"
            value={v.holder}
            onChange={set("holder")}
            error={errors.holder}
          />
          <Field
            label="son kullanma (AA/YY)"
            autoComplete="cc-exp"
            value={v.expiry}
            onChange={set("expiry")}
            error={errors.expiry}
          />
          <Field
            label="cvc"
            inputMode="numeric"
            autoComplete="cc-csc"
            value={v.cvc}
            onChange={set("cvc")}
            error={errors.cvc}
          />
        </div>
      )}
      <p className="font-mono text-xs">
        Demo ödeme: gerçek tahsilat yapılmaz, sadece kart markası ve son 4 hane tutulur.
      </p>
      <Button type="submit" label="devam et" pastel={3} className="self-start" />
    </form>
  );
}
