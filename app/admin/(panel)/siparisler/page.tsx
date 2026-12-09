"use client";
import { useState } from "react";
import { btn, inp } from "@/components/admin/ui";
import { STATUS_LABEL } from "@/components/account/OrderTimeline";
import type { Order, OrderStatus } from "@/lib/api/types";
import { formatTL } from "@/lib/cart/calc";
import { useAccount } from "@/lib/store/account";

function Row({ o }: { o: Order }) {
  const [carrier, setCarrier] = useState(o.shipping.carrier ?? "");
  const [no, setNo] = useState(o.shipping.trackingNo ?? "");
  return (
    <details className="border border-neutral-300 p-3 text-sm">
      <summary className="cursor-pointer">
        {o.number} · {new Date(o.createdAt).toLocaleDateString("tr-TR")} · {formatTL(o.total)} ·{" "}
        {STATUS_LABEL[o.status]}
      </summary>
      <div className="mt-3 flex flex-col gap-3">
        <p>{o.items.map((i) => i.name).join(", ")}</p>
        <p>
          {o.address.fullName}, {o.address.line}, {o.address.district}/{o.address.city}{" "}
          {o.address.postalCode}, {o.address.phone}
        </p>
        <label className="flex max-w-xs flex-col gap-1">
          Durum
          <select
            className={inp}
            value={o.status}
            onChange={(e) =>
              useAccount.getState().setOrderStatus(o.id, e.target.value as OrderStatus)
            }
          >
            {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1">
            Kargo firması
            <input className={inp} value={carrier} onChange={(e) => setCarrier(e.target.value)} />
          </label>
          <label className="flex flex-col gap-1">
            Takip no
            <input className={inp} value={no} onChange={(e) => setNo(e.target.value)} />
          </label>
          <button
            type="button"
            className={btn}
            onClick={() => useAccount.getState().setTracking(o.id, carrier, no)}
          >
            Kaydet
          </button>
        </div>
      </div>
    </details>
  );
}

export default function Page() {
  const orders = useAccount((s) => s.orders);
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-xl font-semibold">Siparişler</h1>
      {orders.length === 0 && <p className="text-sm">Sipariş yok.</p>}
      {orders.map((o) => (
        <Row key={o.id} o={o} />
      ))}
    </div>
  );
}
