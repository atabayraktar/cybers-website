"use client";
import { formatTL } from "@/lib/cart/calc";
import { useMyOrders } from "@/lib/account/useMyOrders";
import { OrderTimeline } from "./OrderTimeline";

/** Readable as text on the cream page (4.5:1 or more), unlike the pastel pool. */
const COLORS = ["#b84200", "#6b3fd4", "#0b7a4b", "#b8177f", "#1f5fbf", "#8a5a00"];
const color = (i: number) => COLORS[i % COLORS.length];

export function OrdersTab() {
  const { orders, error } = useMyOrders();
  if (error)
    return (
      <p role="alert" className="font-mono text-sm">
        {error}
      </p>
    );
  if (!orders) return <p className="font-mono text-sm">yükleniyor…</p>;
  if (orders.length === 0) return <p className="font-mono text-sm">henüz siparişin yok.</p>;
  return (
    <ul className="flex flex-col gap-5">
      {orders.map((o, n) => {
        // names keep counting across orders, so two neighbours never share a colour
        const before = orders.slice(0, n).reduce((sum, x) => sum + x.items.length, 0);
        const accent = color(n + 3);
        return (
          <li
            key={o.id}
            className="flex flex-col gap-4 rounded-(--r) border-2 p-4 font-mono text-sm"
            style={{ borderColor: accent }}
          >
            <div
              className="-mx-4 -mt-4 flex flex-wrap justify-between gap-2 px-4 py-3"
              style={{ backgroundColor: `color-mix(in oklab, ${accent} 18%, var(--page-bg))` }}
            >
              <strong>{o.number}</strong>
              <span>
                {new Date(o.createdAt).toLocaleDateString("tr-TR")} · {formatTL(o.total)}
              </span>
            </div>
            <ul className="flex flex-col gap-1 font-bold">
              {o.items.map((item, j) => (
                <li key={item.productId} style={{ color: color(before + j) }}>
                  {item.name}
                </li>
              ))}
            </ul>
            <OrderTimeline order={o} accent={accent} />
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
        );
      })}
    </ul>
  );
}
