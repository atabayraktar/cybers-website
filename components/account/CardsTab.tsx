"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { toRetained, validateCard, type CardErrors, type CardInput } from "@/lib/checkout/card";
import { useAccount } from "@/lib/store/account";

const blank: CardInput = { number: "", holder: "", expiry: "", cvc: "" };

export function CardsTab() {
  const { cards, addCard, removeCard } = useAccount();
  const [adding, setAdding] = useState(false);
  const [v, setV] = useState(blank);
  const [errors, setErrors] = useState<CardErrors>({});
  const set = (k: keyof CardInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setV({ ...v, [k]: e.target.value });

  if (adding)
    return (
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const er = validateCard(v);
          setErrors(er);
          if (Object.keys(er).length) return;
          addCard(toRetained(v));
          setV(blank);
          setAdding(false);
        }}
      >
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
        <p className="font-mono text-xs sm:col-span-2">
          Sadece kart markası ve son 4 hane saklanır.
        </p>
        <div className="flex gap-2">
          <Button type="submit" label="kaydet" pastel={3} />
          <Button
            type="button"
            label="vazgeç"
            variant="ghost"
            onClick={() => {
              setV(blank);
              setAdding(false);
            }}
          />
        </div>
      </form>
    );
  return (
    <div className="flex flex-col gap-4">
      {cards.length === 0 && <p className="font-mono text-sm">kayıtlı kartın yok.</p>}
      {cards.map((c) => (
        <div
          key={c.id}
          className="flex items-center justify-between gap-3 rounded-(--r) border-2 border-ink p-4 font-mono text-sm"
        >
          <span>
            {c.brand} •••• {c.last4}
          </span>
          <Button type="button" label="sil" variant="ghost" onClick={() => removeCard(c.id)} />
        </div>
      ))}
      <Button
        type="button"
        label="kart ekle"
        className="self-start"
        onClick={() => setAdding(true)}
      />
    </div>
  );
}
