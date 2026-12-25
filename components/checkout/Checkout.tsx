"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EmptyCart } from "@/components/cart/EmptyCart";
import { Button } from "@/components/ui/Button";
import { deliveryFee, subtotal, type DeliveryMethod } from "@/lib/cart/calc";
import { buildOrder } from "@/lib/checkout/order";
import type { AddressInput } from "@/lib/checkout/validate";
import { useAccount } from "@/lib/store/account";
import { useAuth } from "@/lib/store/auth";
import { useAuthUi } from "@/lib/store/authUi";
import { useCart } from "@/lib/store/cart";
import { useCartProducts, useHydrated } from "@/lib/store/catalog";
import { DeliveryStep } from "./DeliveryStep";
import { FinalStep } from "./FinalStep";
import { InfoStep } from "./InfoStep";
import { OrderSummary } from "./OrderSummary";
import { PaymentStep } from "./PaymentStep";
import { Step } from "./Stepper";

/** Review and agreement come before payment: iyzico's form is the last step and ends the checkout. */
const STEPS = ["info", "delivery", "final", "payment"] as const;
type StepId = (typeof STEPS)[number];

export function Checkout() {
  const router = useRouter();
  const hydrated = useHydrated();
  const products = useCartProducts();
  const ids = useCart((s) => s.ids);
  const cartCount = ids.length;
  const user = useAuth((s) => s.user);
  const [open, setOpen] = useState<StepId>("info");
  const [done, setDone] = useState<StepId[]>([]);
  const [address, setAddress] = useState<AddressInput | null>(null);
  const [method, setMethod] = useState<DeliveryMethod>("standard");
  const [placing, setPlacing] = useState(false);

  if (!hydrated || placing)
    return <div className="lane-pad py-16 font-mono text-sm">yükleniyor…</div>;
  if (cartCount === 0)
    return (
      <div className="lane-pad py-16">
        <EmptyCart />
      </div>
    );

  const finish = (s: StepId) => {
    setDone((d) => (d.includes(s) ? d : [...d, s]));
    setOpen(STEPS[STEPS.indexOf(s) + 1] ?? s);
  };
  const locked = (s: StepId) => STEPS.slice(0, STEPS.indexOf(s)).some((p) => !done.includes(p));
  const sub = subtotal(products.map((p) => p.price));
  const methodLabel = `${method === "express" ? "Hızlı" : "Standart"} kargo (${deliveryFee(sub, method)} TL)`;
  const step = (id: StepId, title: string, summary: string | undefined, body: React.ReactNode) => (
    <Step
      title={title}
      summary={summary}
      open={open === id}
      done={done.includes(id)}
      locked={locked(id)}
      onOpen={() => setOpen(id)}
    >
      {body}
    </Step>
  );

  /** Demo mode only (no iyzico keys): records the order without a card. */
  function place() {
    if (!address) return;
    const order = buildOrder({
      products,
      address,
      method,
      count: useAccount.getState().orders.length,
    });
    setPlacing(true);
    useAccount.getState().placeOrder(order);
    useCart.setState({ ids: [] });
    router.push(`/odeme/tamamlandi?siparis=${order.id}`);
  }

  return (
    <div className="lane-pad grid gap-8 py-12 min-[700px]:grid-cols-[minmax(0,1fr)_minmax(15rem,20rem)] land:gap-5 land:py-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,26rem)]">
      <div className="flex flex-col gap-4">
        {!user && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-(--r) border-2 border-ink bg-c3 p-4 font-mono text-sm text-c3-on">
            <span>hesabın var mı? giriş yapınca bilgilerin hazır gelir.</span>
            <Button
              type="button"
              label="giriş yap"
              variant="ghost"
              onClick={() => useAuthUi.getState().openAuth()}
            />
          </div>
        )}
        {step(
          "info",
          "bilgilerin",
          address?.fullName,
          <InfoStep
            key={user?.email ?? "guest"}
            onDone={(a) => {
              setAddress(a);
              finish("info");
            }}
          />,
        )}
        {step(
          "delivery",
          "teslimat",
          methodLabel,
          <DeliveryStep
            method={method}
            sub={sub}
            onChange={setMethod}
            onDone={() => finish("delivery")}
          />,
        )}
        {step(
          "final",
          "son kontrol",
          undefined,
          address && (
            <FinalStep address={address} method={methodLabel} onNext={() => finish("final")} />
          ),
        )}
        {step(
          "payment",
          "ödeme",
          undefined,
          address && open === "payment" && (
            <PaymentStep ids={ids} address={address} method={method} onDemoPay={place} />
          ),
        )}
      </div>
      <OrderSummary products={products} method={method} />
    </div>
  );
}
