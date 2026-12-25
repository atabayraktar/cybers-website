"use client";
import { Button } from "@/components/ui/Button";
import { EXPRESS_SHIPPING, deliveryFee, formatTL, type DeliveryMethod } from "@/lib/cart/calc";
import { DELIVERY } from "@/lib/seller";

const options: { id: DeliveryMethod; label: string; note: string }[] = [
  { id: "standard", label: "Standart kargo", note: DELIVERY.standard },
  { id: "express", label: "Hızlı kargo", note: DELIVERY.express },
];

export function DeliveryStep({
  method,
  sub,
  onChange,
  onDone,
}: {
  method: DeliveryMethod;
  sub: number;
  onChange: (m: DeliveryMethod) => void;
  onDone: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">Teslimat yöntemi</legend>
        {options.map((o) => {
          const fee = o.id === "express" ? EXPRESS_SHIPPING : deliveryFee(sub, "standard");
          return (
            <label
              key={o.id}
              className="flex min-h-11 items-center gap-3 rounded-(--r) border-2 border-ink px-3 py-2 font-mono text-sm"
            >
              <input
                type="radio"
                name="delivery"
                checked={method === o.id}
                onChange={() => onChange(o.id)}
                className="size-4 accent-black"
              />
              <span className="flex-1">
                {o.label}
                {!o.note.startsWith("[") && <span className="text-xs"> · {o.note}</span>}
              </span>
              <span>{fee === 0 ? "ücretsiz" : formatTL(fee)}</span>
            </label>
          );
        })}
      </fieldset>
      <Button type="button" label="devam et" pastel={3} className="self-start" onClick={onDone} />
    </div>
  );
}
