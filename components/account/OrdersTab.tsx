"use client";
import { formatTL } from "@/lib/cart/calc";
import { useAccount } from "@/lib/store/account";
import { OrderTimeline } from "./OrderTimeline";

export function OrdersTab() {
  const orders = useAccount((s) => s.orders);
  if (orders.length === 0) return <p className="font-mono text-sm">henüz siparişin yok.</p>;
  return (
    <ul className="flex flex-col gap-5">
      {orders.map((o) => (
        <li
          key={o.id}
          className="flex flex-col gap-4 rounded-(--r) border-2 border-ink p-4 font-mono text-sm"
        >
          <div className="flex flex-wrap justify-between gap-2">
            <strong>{o.number}</strong>
            <span>
              {new Date(o.createdAt).toLocaleDateString("tr-TR")} · {formatTL(o.total)}
            </span>
          </div>
          <p>{o.items.map((i) => i.name).join(", ")}</p>
          <OrderTimeline order={o} />
          {(o.status === "shipped" || o.status === "delivered") && o.shipping.trackingNo && (
            <p>
              {o.shipping.carrier} · takip no: {o.shipping.trackingNo}
              {o.shipping.trackingUrl && o.shipping.trackingUrl !== "#" && (
                <>
                  {" "}
                  <a
                    href={o.shipping.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4"
                  >
                    kargoyu takip et
                  </a>
                </>
              )}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
