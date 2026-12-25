"use client";
import { Scatter } from "@/components/stickers/Scatter";
import { Smiley } from "@/components/stickers/Smiley";
import { Star } from "@/components/stickers/Star";
import { PixelHeart } from "@/components/stickers/PixelHeart";
import { Button } from "@/components/ui/Button";
import { Glitch } from "@/components/ui/Glitch";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { formatTL } from "@/lib/cart/calc";
import { useAccount } from "@/lib/store/account";
import { useAuth } from "@/lib/store/auth";
import { useAuthUi } from "@/lib/store/authUi";
import { useHydrated } from "@/lib/store/catalog";
import { useIyzicoResult } from "./useIyzicoResult";

export function Thanks({ orderId, paymentToken }: { orderId?: string; paymentToken?: string }) {
  const hydrated = useHydrated();
  const payment = useIyzicoResult(orderId ? undefined : paymentToken);
  const order = useAccount((s) => s.orders.find((o) => o.id === orderId));
  const user = useAuth((s) => s.user);
  return (
    <div className="lane-pad stickers-alive relative flex flex-col items-start gap-6 overflow-hidden py-16 max-lg:pt-6">
      <Scatter
        spots={[
          { s: Star, at: "right-[8%] top-16", size: 110, angle: 2 },
          { s: PixelHeart, at: "right-[24%] bottom-16", size: 80, angle: 9 },
          { s: Smiley, at: "right-[6%] bottom-24", size: 70, angle: 13, desktop: true },
        ]}
      />
      <div className="flex gap-4" aria-hidden>
        <Smiley size={90} angle={3} />
        <Star size={90} angle={7} />
        <PixelHeart size={90} angle={11} />
      </div>
      <Glitch>
        <h1 className="font-display text-[clamp(2.5rem,9vw,8rem)] leading-none">
          <ScrambleText text={payment.status === "failed" ? "olmadı :(" : "teşekkürler!"} />
        </h1>
      </Glitch>
      {payment.status === "checking" ? (
        <p className="font-mono text-sm">ödeme doğrulanıyor…</p>
      ) : payment.status === "failed" ? (
        <div className="flex flex-col items-start gap-4 font-mono text-sm">
          <p role="alert" className="text-[#d92d20]">
            ödeme tamamlanmadı: {payment.message} sepetin duruyor, tekrar deneyebilirsin.
          </p>
          <Button label="ödemeye dön" href="/odeme" pastel={2} />
        </div>
      ) : !hydrated ? null : order ? (
        <div className="flex max-w-prose flex-col gap-3 font-mono text-sm">
          <p>
            sipariş numaran: <strong>{order.number}</strong>
          </p>
          <ul>
            {order.items.map((i) => (
              <li key={i.productId}>
                {i.name} · {formatTL(i.price)}
              </li>
            ))}
          </ul>
          <p>
            toplam: {formatTL(order.total)} ·{" "}
            {order.shipping.method === "express" ? "hızlı" : "standart"} kargo
          </p>
          <p>Siparişini profilinden takip edebilirsin</p>
          <Button
            label="siparişlerimi gör"
            pastel={3}
            className="self-start"
            onClick={() =>
              user ? useAuthUi.getState().openProfile("orders") : useAuthUi.getState().openAuth()
            }
          />
        </div>
      ) : (
        <div className="flex flex-col items-start gap-4 font-mono text-sm">
          <p>
            sipariş bilgisi bulunamadı. siparişin varsa hesabındaki siparişlerim sekmesinden
            bakabilirsin.
          </p>
          <Button label="Shop" href="/shop" pastel={2} />
        </div>
      )}
    </div>
  );
}
