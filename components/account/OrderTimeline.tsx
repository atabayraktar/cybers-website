import type { Order, OrderStatus } from "@/lib/api/types";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  received: "Sipariş alındı",
  preparing: "Hazırlanıyor",
  shipped: "Kargolandı",
  delivered: "Teslim edildi",
};
const ORDER: OrderStatus[] = ["received", "preparing", "shipped", "delivered"];

/** Four states, reached ones filled. No numbers (G3). */
export function OrderTimeline({ order, accent = "var(--ink)" }: { order: Order; accent?: string }) {
  const at = ORDER.indexOf(order.status);
  return (
    <ol className="grid grid-cols-2 gap-3" aria-label="Sipariş durumu">
      {ORDER.map((s, i) => (
        <li
          key={s}
          aria-current={i === at ? "step" : undefined}
          className="flex flex-col gap-2 font-mono text-xs"
        >
          <span
            className="h-2 rounded-(--r) border-2"
            style={{ borderColor: accent, backgroundColor: i <= at ? accent : undefined }}
          />
          <span className={i <= at ? "font-bold" : "opacity-60"}>{STATUS_LABEL[s]}</span>
        </li>
      ))}
    </ol>
  );
}
