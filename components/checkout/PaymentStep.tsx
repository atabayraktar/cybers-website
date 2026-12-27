"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { visitorKey } from "@/lib/checkout/visitor";
import type { AddressInput } from "@/lib/checkout/validate";

type Init =
  | { mode: "loading" }
  | { mode: "iyzico"; content: string }
  | { mode: "demo"; order: string }
  | { mode: "error"; message: string };

const PayLogo = () => (
  <Image
    src="/payment/iyzico-ile-ode.svg"
    alt="iyzico ile Öde"
    width={210}
    height={31}
    className="h-auto w-[13rem] max-w-full"
  />
);

/**
 * Payment is iyzico's own Checkout Form (their fields, their 3-D Secure); we never see the card.
 * The server starts the form, we mount iyzico's script into #iyzipay-checkout-form, and iyzico
 * redirects to /api/odeme/iyzico/callback when the shopper is done.
 * Without iyzico keys the step runs in demo mode so the flow stays testable.
 */
export function PaymentStep({
  ids,
  address,
  note,
  onDemoPay,
}: {
  ids: string[];
  address: AddressInput;
  note: string;
  onDemoPay: (order: string) => void;
}) {
  const [init, setInit] = useState<Init>({ mode: "loading" });
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    // a moment later: React's double mount in development must not hold the pieces twice
    const start = setTimeout(() => {
      fetch("/api/odeme/iyzico", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, address, note, visitor: visitorKey() }),
        signal: ctrl.signal,
      })
        .then((r) => r.json() as Promise<Init>)
        .then(setInit)
        .catch((e) => {
          if (!ctrl.signal.aborted)
            setInit({
              mode: "error",
              message: e instanceof Error ? e.message : "Bağlantı hatası.",
            });
        });
    }, 0);
    return () => {
      clearTimeout(start);
      ctrl.abort();
    };
  }, [ids, address, note]);

  useEffect(() => {
    if (init.mode !== "iyzico" || !host.current) return;
    // iyzico's snippet only boots once per page (`if (typeof iyziInit == 'undefined')`); reset it
    const w = window as unknown as Record<string, unknown>;
    w.iyziInit = undefined;
    w.iyziUcsInit = undefined;
    const tpl = document.createElement("template");
    tpl.innerHTML = init.content;
    const added: HTMLScriptElement[] = [];
    tpl.content.querySelectorAll("script").forEach((old) => {
      // scripts set through innerHTML never run; recreate them so the browser executes them
      const s = document.createElement("script");
      if (old.src) s.src = old.src;
      s.text = old.text;
      document.body.appendChild(s);
      added.push(s);
    });
    return () => added.forEach((s) => s.remove());
  }, [init]);

  if (init.mode === "loading") return <p className="font-mono text-sm">ödeme formu açılıyor…</p>;
  if (init.mode === "error")
    return (
      <p role="alert" className="font-mono text-sm text-[#d92d20]">
        {init.message}
      </p>
    );
  if (init.mode === "demo")
    return (
      <div className="flex flex-col gap-4 rounded-(--r) border-2 border-dashed border-ink p-5 font-mono text-sm">
        <PayLogo />
        <p>
          Kart bilgileri iyzico&apos;nun güvenli ödeme formunda girilir. iyzico anahtarları
          eklendiğinde form tam burada açılır.
        </p>
        <p className="text-xs">Demo mod: gerçek tahsilat yapılmaz.</p>
        <Button
          type="button"
          label="demo ödemeyi tamamla"
          pastel={3}
          className="self-start"
          onClick={() => onDemoPay(init.order)}
        />
      </div>
    );
  return (
    <div className="flex flex-col gap-4">
      <PayLogo />
      <div ref={host} id="iyzipay-checkout-form" className="responsive min-h-96" />
    </div>
  );
}
