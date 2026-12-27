"use client";
import { Button } from "@/components/ui/Button";
import { formatTL } from "@/lib/cart/calc";
import { DELIVERY } from "@/lib/seller";

/** There is one way to ship, so this step only tells the price and the time. */
export function DeliveryStep({ fee, onDone }: { fee: number; onDone: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="flex min-h-11 items-center justify-between gap-3 rounded-(--r) border-2 border-ink px-3 py-2 font-mono text-sm">
        <span>
          Standart kargo
          {!DELIVERY.standard.startsWith("[") && (
            <span className="text-xs"> · {DELIVERY.standard}</span>
          )}
        </span>
        <span>{fee === 0 ? "ücretsiz" : formatTL(fee)}</span>
      </p>
      <Button type="button" label="devam et" pastel={3} className="self-start" onClick={onDone} />
    </div>
  );
}
