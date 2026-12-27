"use client";
import { Sticker } from "@/components/stickers/Sticker";
import { Scatter } from "@/components/stickers/Scatter";
import { Button } from "@/components/ui/Button";
import { Glitch } from "@/components/ui/Glitch";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { formatTL } from "@/lib/cart/calc";
import { useAuth } from "@/lib/store/auth";
import { useAuthUi } from "@/lib/store/authUi";
import { useOrderResult } from "./useOrderResult";

export function Thanks({ orderId, failed }: { orderId?: string; failed?: boolean }) {
  const result = useOrderResult(orderId);
  const order = result.status === "found" ? result.order : null;
  const refund = order?.status === "refund";
  const unpaid = !refund && (order ? ["pending", "expired"].includes(order.status) : failed);
  const user = useAuth((s) => s.user);
  return (
    <div className="lane-pad stickers-alive relative flex flex-col items-start gap-6 overflow-hidden py-16 max-lg:pt-6">
      <Scatter
        spots={[
          { s: "skate-cat", at: "right-[8%] top-16", size: 110, angle: 2 },
          { s: "shell", at: "right-[24%] bottom-16", size: 80, angle: 9 },
          { s: "crown-toast", at: "right-[6%] bottom-24", size: 70, angle: 13, desktop: true },
        ]}
      />
      <div className="flex gap-4" aria-hidden>
        <Sticker name="cool-cat" size={90} angle={3} />
        <Sticker name="heart" size={90} angle={7} />
        <Sticker name="rocking-cat" size={90} angle={11} />
      </div>
      <Glitch>
        <h1 className="font-display text-[clamp(2.5rem,9vw,8rem)] leading-none">
          <ScrambleText text={unpaid || refund ? "olmadı :(" : "teşekkürler!"} />
        </h1>
      </Glitch>
      {result.status === "loading" ? (
        <p className="font-mono text-sm">ödeme doğrulanıyor…</p>
      ) : refund ? (
        <p role="alert" className="max-w-prose font-mono text-sm">
          ödemen alındı ama parça sen öderken satıldı. paranı iade edeceğiz, sipariş numaran:{" "}
          <strong>{order.number}</strong>
        </p>
      ) : unpaid ? (
        <div className="flex flex-col items-start gap-4 font-mono text-sm">
          <p role="alert" className="text-[#d92d20]">
            ödeme tamamlanmadı. sepetin duruyor, tekrar deneyebilirsin.
          </p>
          <Button label="ödemeye dön" href="/odeme" pastel={2} />
        </div>
      ) : order ? (
        <div className="flex max-w-prose flex-col gap-3 font-mono text-sm">
          <p>
            sipariş numaran: <strong>{order.number}</strong>
          </p>
          <ul>
            {order.items.map((i) => (
              <li key={i.productId}>
                <span className="font-name font-bold">{i.name}</span> · {formatTL(i.price)}
              </li>
            ))}
          </ul>
          {!!order.discount && <p>indirim: −{formatTL(order.discount)}</p>}
          <p>toplam: {formatTL(order.total)}</p>
          <p>
            {user
              ? "siparişini hesabından takip edebilirsin."
              : "ayrıntıları mailine gönderdik. kargoya verince tekrar yazacağız."}
          </p>
          {user && (
            <Button
              label="siparişlerimi gör"
              pastel={3}
              className="self-start"
              onClick={() => useAuthUi.getState().openProfile("orders")}
            />
          )}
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
